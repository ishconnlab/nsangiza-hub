import mongoose from 'mongoose'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest'

let app: typeof import('../app').default

beforeAll(async () => {
  const testUri = process.env.TEST_MONGODB_URI
  if (!testUri) throw new Error('TEST_MONGODB_URI is required for isolated integration tests.')
  process.env.NODE_ENV = 'test'
  process.env.MONGODB_URI = testUri
  process.env.MONGODB_DB_NAME = 'nsangiza_hub_test'
  process.env.JWT_ACCESS_SECRET = 'integration-access-secret'
  process.env.JWT_REFRESH_SECRET = 'integration-refresh-secret'
  process.env.CLIENT_ORIGIN = 'http://localhost:5173'
  await mongoose.connect(testUri, { dbName: 'nsangiza_hub_test' })
  app = (await import('../app')).default
})

beforeEach(async () => {
  await mongoose.connection.db?.dropDatabase()
})

afterAll(async () => {
  await mongoose.connection.db?.dropDatabase()
  await mongoose.disconnect()
})

async function registerUser(overrides: Record<string, unknown> = {}) {
  return request(app).post('/api/v1/auth/register').send({
    email: 'integration-user@example.rw',
    password: 'TestPassword!2026',
    displayName: 'Integration User',
    consent: true,
    ...overrides,
  })
}

describe('authentication and authorization', () => {
  it('registers, logs in, refreshes, rejects invalid tokens and logs out', async () => {
    const registered = await registerUser({ role: 'ADMIN' })
    expect(registered.status).toBe(201)
    expect(registered.body.data.user.role).toBe('USER')

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'integration-user@example.rw',
      password: 'TestPassword!2026',
    })
    expect(login.status).toBe(200)
    expect(login.body.data.accessToken).toBeTruthy()
    const loginCookies = Array.isArray(login.headers['set-cookie']) ? login.headers['set-cookie'] : [login.headers['set-cookie']].filter(Boolean)
    expect(loginCookies.join(';')).toContain('nh_refresh=')
    const refreshCookie = loginCookies[0]?.split(';')[0]

    const agent = request.agent(app)
    await agent.post('/api/v1/auth/login').send({
      email: 'integration-user@example.rw',
      password: 'TestPassword!2026',
    })
    const refreshed = await agent.post('/api/v1/auth/refresh')
    expect(refreshed.status).toBe(200)
    expect(refreshed.body.data.accessToken).toBeTruthy()

    const invalid = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid')
    expect(invalid.status).toBe(401)

    const logout = await agent.post('/api/v1/auth/logout')
    expect(logout.status).toBe(200)
    const reusedRefresh = await request(app).post('/api/v1/auth/refresh').set('Cookie', refreshCookie ?? '')
    expect(reusedRefresh.status).toBe(401)
  })
})

describe('professional and appointment workflows', () => {
  it('registers and verifies a mental-health professional, then exposes it publicly', async () => {
    const proReg = await registerUser({
      email: 'integration-prof@example.rw',
      displayName: 'Integration Psychologist',
      role: 'PROFESSIONAL',
    })
    expect(proReg.status).toBe(201)
    const proToken = proReg.body.data.accessToken as string
    const proId = proReg.body.data.professionalId as string

    const professional = await mongoose.connection.collection('professionals').findOne({ _id: new mongoose.Types.ObjectId(proId) })
    expect(professional).toBeTruthy()

    await mongoose.connection.collection('professionals').updateOne(
      { _id: new mongoose.Types.ObjectId(proId) },
      { $set: { type: 'psychology', providerType: 'Clinical Psychologist', name: 'Integration Psychologist', city: 'Kigali', active: true, 'verification.status': 'Submitted', specializations: ['Anxiety'] } },
    )
    const submitted = await request(app).post('/api/v1/professional/me/submit').set('Authorization', `Bearer ${proToken}`)
    expect([200, 201]).toContain(submitted.status)

    const passwordHash = await bcrypt.hash('AdminPassword!2026', 10)
    await mongoose.connection.collection('users').insertOne({
      email: 'integration-admin@example.rw',
      passwordHash,
      displayName: 'Integration Admin',
      role: 'ADMIN',
      active: true,
      authVersion: 0,
      onboarding: {},
      consent: { accepted: true, acceptedAt: new Date(), version: 'test' },
      notificationSettings: { appointmentReminders: true, messages: true, followUps: true, system: true },
      privacySettings: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const login = await request(app).post('/api/v1/auth/login').send({ email: 'integration-admin@example.rw', password: 'AdminPassword!2026' })
    const adminToken = login.body.data.accessToken as string
    const approval = await request(app)
      .patch(`/api/v1/admin/professionals/${proId}/verification`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Approved', reviewNote: 'Test approval' })
    expect(approval.status).toBe(200)

    const publicList = await request(app).get('/api/v1/professionals').query({ type: 'psychology', specialization: 'Anxiety' })
    expect(publicList.status).toBe(200)
    expect(publicList.body.data.some((item: { id: string }) => item.id === proId)).toBe(true)
  })

  it('creates an appointment only with a paid payment and rejects conflicts and duplicate payment use', async () => {
    const user = await registerUser({ email: 'booking-user@example.rw', displayName: 'Booking User' })
    const userToken = user.body.data.accessToken as string

    const professional = await mongoose.connection.collection('professionals').insertOne({
      name: 'Booking Professional',
      providerType: 'Clinical Psychologist',
      type: 'psychology',
      active: true,
      verification: { status: 'Approved', documents: [] },
      pricePerSession: 18000,
      sessionTypes: ['Video call'],
      availability: [{ day: 'Monday', start: '09:00', end: '17:00', enabled: true }],
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const payment = await mongoose.connection.collection('payments').insertOne({
      user: new mongoose.Types.ObjectId(user.body.data.user.id),
      serviceType: 'professional',
      serviceId: professional.insertedId,
      amount: 18000,
      method: 'momo',
      status: 'paid',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const monday = new Date()
    monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 || 7))
    monday.setHours(10, 0, 0, 0)

    const created = await request(app).post('/api/v1/appointments').set('Authorization', `Bearer ${userToken}`).send({
      professionalId: professional.insertedId.toString(),
      paymentId: payment.insertedId.toString(),
      date: monday.toISOString(),
      durationMin: 45,
      type: 'Video call',
    })
    expect(created.status).toBe(201)
    const appointmentId = created.body.data.appointment._id as string

    const conflict = await request(app).post('/api/v1/appointments').set('Authorization', `Bearer ${userToken}`).send({
      professionalId: professional.insertedId.toString(),
      paymentId: payment.insertedId.toString(),
      date: monday.toISOString(),
      durationMin: 45,
      type: 'Video call',
    })
    expect([400, 409]).toContain(conflict.status)

    const other = await registerUser({ email: 'other-user@example.rw', displayName: 'Other User' })
    const forbidden = await request(app).get(`/api/v1/appointments/${appointmentId}`).set('Authorization', `Bearer ${other.body.data.accessToken}`)
    expect(forbidden.status).toBe(403)

    const cancelled = await request(app).patch(`/api/v1/appointments/${appointmentId}/status`).set('Authorization', `Bearer ${userToken}`).send({ status: 'cancelled' })
    expect(cancelled.status).toBe(200)
  })
})

describe('seminars, resources and private documents', () => {
  it('creates and registers for a seminar with a verified paid payment', async () => {
    const passwordHash = await bcrypt.hash('AdminPassword!2026', 10)
    await mongoose.connection.collection('users').insertOne({
      email: 'seminar-admin@example.rw',
      passwordHash,
      displayName: 'Seminar Admin',
      role: 'ADMIN',
      active: true,
      authVersion: 0,
      onboarding: {},
      consent: { accepted: true, acceptedAt: new Date(), version: 'test' },
      notificationSettings: {},
      privacySettings: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'seminar-admin@example.rw',
      password: 'AdminPassword!2026',
    })
    const adminToken = adminLogin.body.data.accessToken as string

    const future = new Date(Date.now() + 7 * 24 * 60 * 60_000).toISOString()
    const created = await request(app)
      .post('/api/v1/marketplace/admin/seminars')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Integration Mental Health Seminar',
        topic: 'Stress and practical wellbeing',
        category: 'psychology',
        date: future,
        time: '10:00',
        speaker: 'Test Facilitator',
        price: 5000,
        capacity: 20,
        joinUrl: 'https://example.rw/seminar',
      })
    expect(created.status).toBe(201)
    const seminarId = created.body.data.seminar._id as string

    const user = await registerUser({ email: 'seminar-user@example.rw', displayName: 'Seminar User' })
    const userToken = user.body.data.accessToken as string
    const seminar = await mongoose.connection.collection('seminars').findOne({ _id: new mongoose.Types.ObjectId(seminarId) })
    expect(seminar).toBeTruthy()
    const payment = await mongoose.connection.collection('payments').insertOne({
      user: new mongoose.Types.ObjectId(user.body.data.user.id),
      serviceType: 'seminar',
      serviceId: new mongoose.Types.ObjectId(seminarId),
      amount: 5000,
      method: 'momo',
      status: 'paid',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const registered = await request(app)
      .post(`/api/v1/marketplace/seminars/${seminarId}/register`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ paymentId: payment.insertedId.toString() })
    expect(registered.status).toBe(201)

    const duplicate = await request(app)
      .post(`/api/v1/marketplace/seminars/${seminarId}/register`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ paymentId: payment.insertedId.toString() })
    expect(duplicate.status).toBe(400)
  })

  it('creates, updates and deletes a resource and enforces paid book access', async () => {
    const passwordHash = await bcrypt.hash('ResourceAdmin!2026', 10)
    await mongoose.connection.collection('users').insertOne({
      email: 'resource-admin@example.rw',
      passwordHash,
      displayName: 'Resource Admin',
      role: 'ADMIN',
      active: true,
      authVersion: 0,
      onboarding: {},
      consent: { accepted: true, acceptedAt: new Date(), version: 'test' },
      notificationSettings: {},
      privacySettings: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'resource-admin@example.rw',
      password: 'ResourceAdmin!2026',
    })
    const token = login.body.data.accessToken as string
    const created = await request(app).post('/api/v1/admin/resources').set('Authorization', `Bearer ${token}`).send({
      title: 'Test stress resource',
      slug: 'test-stress-resource',
      summary: 'A test educational resource',
      body: 'Educational content for testing.',
      category: 'Stress',
      language: 'English',
      published: true,
    })
    expect(created.status).toBe(201)
    const resourceId = created.body.data.resource.id as string
    const updated = await request(app).patch(`/api/v1/admin/resources/${resourceId}`).set('Authorization', `Bearer ${token}`).send({
      summary: 'Updated test resource summary',
    })
    expect(updated.status).toBe(200)

    const deleted = await request(app).delete(`/api/v1/admin/resources/${resourceId}`).set('Authorization', `Bearer ${token}`)
    expect(deleted.status).toBe(200)

    const user = await registerUser({ email: 'restricted-book@example.rw', displayName: 'Restricted Reader' })
    const book = await mongoose.connection.collection('books').insertOne({
      title: 'Test Psychology Book',
      category: 'psychology',
      active: true,
      price: 4000,
      fileUrl: '',
      samplePages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const denied = await request(app)
      .get(`/api/v1/marketplace/books/${book.insertedId.toString()}/access`)
      .set('Authorization', `Bearer ${user.body.data.accessToken}`)
    expect(denied.status).toBe(403)
  })

  it('stores and restricts verification documents', async () => {
    const pro = await registerUser({
      email: 'document-pro@example.rw',
      displayName: 'Document Professional',
      role: 'PROFESSIONAL',
    })
    const proToken = pro.body.data.accessToken as string
    const proId = pro.body.data.professionalId as string

    const uploaded = await request(app)
      .post('/api/v1/professional/me/documents')
      .set('Authorization', `Bearer ${proToken}`)
      .send({
        label: 'Credential',
        fileName: 'credential.pdf',
        dataUrl: 'data:application/pdf;base64,JVBGRi0xLjcnCg==',
      })
    expect(uploaded.status).toBe(201)

    const professional = await mongoose.connection.collection('professionals').findOne({ _id: new mongoose.Types.ObjectId(proId) })
    const fileName = (professional?.verification as { documents?: string[] } | undefined)?.documents?.[0]?.split('/').pop()
    expect(fileName).toBeTruthy()

    const other = await registerUser({ email: 'document-other@example.rw', displayName: 'Document Other' })
    const forbidden = await request(app)
      .get(`/api/v1/documents/${fileName}`)
      .set('Authorization', `Bearer ${other.body.data.accessToken}`)
    expect(forbidden.status).toBe(403)

    const owner = await request(app)
      .get(`/api/v1/documents/${fileName}`)
      .set('Authorization', `Bearer ${proToken}`)
    expect(owner.status).toBe(200)
  })
})

describe('admin-managed public team profiles', () => {
  it('restricts management to administrators and exposes only published profile fields', async () => {
    const user = await registerUser({ email: 'team-user@example.rw', displayName: 'Team Visitor' })
    const forbiddenList = await request(app)
      .get('/api/v1/admin/team')
      .set('Authorization', `Bearer ${user.body.data.accessToken}`)
    expect(forbiddenList.status).toBe(403)

    const forbiddenCreate = await request(app)
      .post('/api/v1/admin/team')
      .set('Authorization', `Bearer ${user.body.data.accessToken}`)
      .send({ name: 'Unauthorized Profile', title: 'Test', published: true })
    expect(forbiddenCreate.status).toBe(403)

    const passwordHash = await bcrypt.hash('TeamAdmin!2026', 10)
    await mongoose.connection.collection('users').insertOne({
      email: 'team-admin@example.rw',
      passwordHash,
      displayName: 'Team Admin',
      role: 'ADMIN',
      active: true,
      authVersion: 0,
      onboarding: {},
      consent: { accepted: true, acceptedAt: new Date(), version: 'test' },
      notificationSettings: {},
      privacySettings: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'team-admin@example.rw',
      password: 'TeamAdmin!2026',
    })
    expect(login.status).toBe(200)
    const adminToken = login.body.data.accessToken as string

    const created = await request(app)
      .post('/api/v1/admin/team')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Staff Member', title: 'Operations', bio: 'A test profile.', order: 2 })
    expect(created.status).toBe(201)
    const memberId = created.body.data.member.id as string

    const hidden = await request(app).get('/api/v1/team')
    expect(hidden.status).toBe(200)
    expect(hidden.body.data.members).toEqual([])

    const adminList = await request(app).get('/api/v1/admin/team').set('Authorization', `Bearer ${adminToken}`)
    expect(adminList.status).toBe(200)
    expect(adminList.body.data.members).toHaveLength(1)

    const published = await request(app)
      .patch(`/api/v1/admin/team/${memberId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ published: true, imageUrl: '/images/team-test.webp' })
    expect(published.status).toBe(200)

    const publicList = await request(app).get('/api/v1/team')
    expect(publicList.status).toBe(200)
    expect(publicList.body.data.members).toHaveLength(1)
    expect(publicList.body.data.members[0]).toEqual({
      id: memberId,
      name: 'Test Staff Member',
      title: 'Operations',
      bio: 'A test profile.',
      imageUrl: '/images/team-test.webp',
      order: 2,
    })

    const deleted = await request(app)
      .delete(`/api/v1/admin/team/${memberId}`)
      .set('Authorization', `Bearer ${adminToken}`)
    expect(deleted.status).toBe(200)
  })
})
