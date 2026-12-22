import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import { ApiError, asyncHandler } from '../lib/errors'
import { ok } from '../lib/response'
import { requireAuth, requireRole, type AuthedRequest as AReq } from '../middleware/auth'
import User from '../models/User'
import Professional from '../models/Professional'
import Appointment from '../models/Appointment'
import Resource from '../models/Resource'
import TeamMember from '../models/TeamMember'
import SafeguardingCase from '../models/SafeguardingCase'
import AuditLog from '../models/AuditLog'
import Notification from '../models/Notification'

const router = Router()
router.use(requireAuth)
router.use(requireRole('ADMIN', 'SUPER_ADMIN', 'MODERATOR', 'SUPERVISOR'))

// The most sensitive administrative actions are reserved for real
// administrators. Moderators and supervisors keep verification review,
// safeguarding work.
const requireAdminOnly = requireRole('ADMIN', 'SUPER_ADMIN')

router.get(
  '/dashboard',
  asyncHandler(async (_req: AReq, res) => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [totalUsers, activeUsers, verifiedProfessionals, pendingProfessionals, appointmentsTotal, sessionsCompleted, safeguardingOpen, resourcesPublished] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ lastLoginAt: { $gte: startOfMonth } }),
        Professional.countDocuments({ 'verification.status': 'Approved' }),
        Professional.countDocuments({ 'verification.status': { $in: ['Submitted', 'Under Review'] } }),
        Appointment.countDocuments(),
        Appointment.countDocuments({ status: 'completed' }),
        SafeguardingCase.countDocuments({ status: { $in: ['New', 'Under Review', 'Escalated'] } }),
        Resource.countDocuments({ published: true }),
      ])

    // Growth series (last 12 buckets to keep seed fast)
    const userGrowth = await mongoose.connection.collection('users')
      .aggregate([
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ])
      .toArray()

    const sessionsSeries = await mongoose.connection.collection('appointments')
      .aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$date' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ])
      .toArray()

    const supportCategoryBreakdown = await mongoose.connection.collection('professionals')
      .aggregate([
        { $unwind: '$specializations' },
        { $group: { _id: '$specializations', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ])
      .toArray()

    const providerActivity = await mongoose.connection.collection('professionals')
      .aggregate([
        { $group: { _id: { $ifNull: ['$city', 'Kigali'] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 9 },
      ])
      .toArray()

    const appointmentCompletion = await mongoose.connection.collection('appointments')
      .aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
      .toArray()

    res.json(
      ok({
        stats: {
          totalUsers,
          activeUsers,
          verifiedProfessionals,
          pendingProfessionals,
          appointmentsTotal,
          sessionsCompleted,
          safeguardingOpen,
          resourcesPublished,
        },
        series: {
          userGrowth: userGrowth.map((r) => ({ month: r._id as string, count: r.count as number })),
          sessions: sessionsSeries.map((r) => ({ month: r._id as string, count: r.count as number })),
        },
        charts: {
          supportCategories: supportCategoryBreakdown.map((r) => ({ label: r._id as string, value: r.count as number })),
          providerActivity: providerActivity.map((r) => ({ label: r._id as string, value: r.count as number })),
          appointmentCompletion: appointmentCompletion.map((r) => ({ label: r._id as string, value: r.count as number })),
        },
      }),
    )
  }),
)

router.get(
  '/users',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const { q, role, page = '1', pageSize = '20' } = req.query as Record<string, string>
    const filter: Record<string, unknown> = {}
    if (q) filter.$or = [{ displayName: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }]
    if (role) filter.role = role

    const pageNum = Math.max(1, Number(page) || 1)
    const size = Math.min(50, Math.max(1, Number(pageSize) || 20))
    const total = await User.countDocuments(filter)
    const users = await User.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean()
    res.json(
      ok({
        users: users.map((u) => ({ id: String(u._id), displayName: u.displayName, email: u.email, role: u.role, city: u.city, active: u.active, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt })),
        total,
        page: pageNum,
        pageSize: size,
      }),
    )
  }),
)

router.patch(
  '/users/:id/status',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const body = z.object({ active: z.boolean() }).parse(req.body)
    if (req.params.id === req.userId && !body.active) {
      throw ApiError.badRequest('You cannot deactivate your own account.')
    }
    const target = await User.findById(req.params.id).select('role active').lean()
    if (!target) throw ApiError.notFound('User not found.')
    if (!body.active && target.role !== 'USER' && req.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only a super administrator can deactivate staff accounts.')
    }
    await User.updateOne({ _id: req.params.id }, { active: body.active })
    await AuditLog.create({ actor: String(req.userId), action: 'admin.user.set-active', resource: 'User', resourceId: req.params.id })
    res.json(ok({ id: req.params.id, active: body.active }, 'User status updated.'))
  }),
)

router.get(
  '/professionals',
  asyncHandler(async (req: AReq, res) => {
    const { status, q, page = '1', pageSize = '20' } = req.query as Record<string, string>
    const filter: Record<string, unknown> = {}
    if (status) filter['verification.status'] = status
    if (q) filter.$or = [{ name: { $regex: q, $options: 'i' } }, { providerType: { $regex: q, $options: 'i' } }]

    const pageNum = Math.max(1, Number(page) || 1)
    const size = Math.min(50, Math.max(1, Number(pageSize) || 20))
    const total = await Professional.countDocuments(filter)
    const items = await Professional.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean()
    res.json(
      ok({
        professionals: items.map((p) => ({ id: String(p._id), userId: p.user ? String(p.user) : undefined, name: p.name, providerType: p.providerType, city: p.city, languages: p.languages, specializations: p.specializations, verification: p.verification, documents: p.verification?.documents ?? [], isDemo: p.isDemo, createdAt: p.createdAt })),
        total,
        page: pageNum,
        pageSize: size,
      }),
    )
  }),
)

router.get(
  '/professionals/pending',
  asyncHandler(async (req: AReq, res) => {
    const items = await Professional.find({ 'verification.status': { $in: ['Submitted', 'Under Review'] } }).sort({ createdAt: 1 }).limit(100).lean()
    res.json(ok({ professionals: items.map((p) => ({ id: String(p._id), name: p.name, providerType: p.providerType, verification: p.verification, createdAt: p.createdAt })) }))
  }),
)

router.get(
  '/professionals/:id',
  asyncHandler(async (req: AReq, res) => {
    const professional = await Professional.findById(req.params.id).lean()
    if (!professional) throw ApiError.notFound('Professional not found.')
    const account = professional.user
      ? await User.findById(professional.user).select('email displayName role active createdAt lastLoginAt').lean()
      : null
    res.json(
      ok({
        professional: { ...professional, id: String(professional._id) },
        account: account ? { ...account, id: String(account._id) } : null,
      }),
    )
  }),
)

const verificationSchema = z.object({
  status: z.enum(['Approved', 'Rejected', 'Under Review', 'Suspended', 'Request Changes']),
  reviewNote: z.string().optional(),
})

router.patch(
  '/professionals/:id/verification',
  asyncHandler(async (req: AReq, res) => {
    const body = verificationSchema.parse(req.body)
    const professional = await Professional.findById(req.params.id)
    if (!professional) throw ApiError.notFound('Professional not found.')
    professional.verification.status = body.status === 'Request Changes' ? 'Rejected' : body.status
    professional.verification.reviewedBy = req.userId as unknown as typeof professional.verification.reviewedBy
    professional.verification.reviewedAt = new Date()
    professional.verification.reviewNote = body.reviewNote ?? ''
    await professional.save()
    if (professional.user) {
      await Notification.create({
        user: professional.user,
        type: 'professional',
        title: 'Application update',
        body: `Your application status is now: ${professional.verification.status}.`,
        link: '/professional/profile',
      })
    }
    await AuditLog.create({ actor: String(req.userId), action: `admin.verification.${body.status.toLowerCase().replace(' ', '-')}`, resource: 'Professional', resourceId: req.params.id })
    res.json(ok({ id: req.params.id, verification: professional.verification }, `Application ${body.status.toLowerCase()}.`))
  }),
)

router.get(
  '/safeguarding',
  asyncHandler(async (_req: AReq, res) => {
    const cases = await SafeguardingCase.find().sort({ createdAt: -1 }).limit(100).lean()
    res.json(
      ok({
        restricted: true,
        cases: cases.map((c) => ({ id: String(c._id), caseId: c.caseId, riskLevel: c.riskLevel, status: c.status, createdAt: c.createdAt, assignedReviewer: c.assignedReviewerName ?? '' })),
      }),
    )
  }),
)

const safeguardingSchema = z.object({ status: z.string(), assignedReviewerName: z.string().optional(), note: z.string().optional() })

router.patch(
  '/safeguarding/:id',
  asyncHandler(async (req: AReq, res) => {
    const body = safeguardingSchema.parse(req.body)
    const item = await SafeguardingCase.findById(req.params.id)
    if (!item) throw ApiError.notFound('Case not found.')
    item.status = body.status as typeof item.status
    if (body.assignedReviewerName !== undefined) item.assignedReviewerName = body.assignedReviewerName
    if (body.note) item.actions.push({ note: body.note, by: String(req.userId), at: new Date() })
    await item.save()
    await AuditLog.create({ actor: String(req.userId), action: `admin.safeguarding.${body.status.toLowerCase().replace(' ', '-')}`, resource: 'SafeguardingCase', resourceId: req.params.id })
    res.json(ok({ id: req.params.id, status: item.status }, 'Safeguarding case updated.'))
  }),
)

const resourceSchema = z.object({
  title: z.string().min(3),
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must use lowercase letters, numbers and dashes.'),
  summary: z.string().optional(),
  body: z.string().optional(),
  category: z.string().optional(),
  language: z.string().optional(),
  readingTimeMin: z.number().optional(),
  author: z.string().optional(),
  reviewer: z.string().optional(),
  reviewStatus: z.string().optional(),
  published: z.boolean().optional(),
  featuredImage: z.string().trim().max(500).refine(
    (value) => !value || /^https:\/\/\S+$/i.test(value) || (value.startsWith('/images/') && !value.includes('..')),
    'Use a secure HTTPS image URL or an image under /images/.',
  ).optional(),
  tags: z.array(z.string()).optional(),
})

const teamMemberFieldsSchema = z.object({
  name: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(600),
  imageUrl: z.string().trim().max(500).refine((value) => {
    if (!value) return true
    if (value.startsWith('/images/')) return !value.includes('..')
    return value.startsWith('https://') && z.string().url().safeParse(value).success
  }, 'Photo must be an HTTPS URL or a public /images path.'),
  order: z.number().int().min(0).max(1000),
  published: z.boolean(),
})

const teamMemberSchema = teamMemberFieldsSchema.extend({
  bio: teamMemberFieldsSchema.shape.bio.default(''),
  imageUrl: teamMemberFieldsSchema.shape.imageUrl.default(''),
  order: teamMemberFieldsSchema.shape.order.default(0),
  published: teamMemberFieldsSchema.shape.published.default(false),
})

function serializeTeamMember(member: { _id: mongoose.Types.ObjectId; name: string; title: string; bio: string; imageUrl: string; order: number; published: boolean; createdAt: Date; updatedAt: Date }) {
  return {
    id: String(member._id),
    name: member.name,
    title: member.title,
    bio: member.bio,
    imageUrl: member.imageUrl,
    order: member.order,
    published: member.published,
    createdAt: member.createdAt,
    updatedAt: member.updatedAt,
  }
}

router.get(
  '/team',
  requireAdminOnly,
  asyncHandler(async (_req: AReq, res) => {
    const members = await TeamMember.find().sort({ order: 1, name: 1 }).lean()
    res.json(ok({ members: members.map(serializeTeamMember) }))
  }),
)

router.post(
  '/team',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const body = teamMemberSchema.parse(req.body)
    const member = await TeamMember.create(body)
    await AuditLog.create({ actor: String(req.userId), action: 'admin.team-member.create', resource: 'TeamMember', resourceId: String(member._id) })
    res.status(201).json(ok({ member: serializeTeamMember(member) }, 'Team member created.'))
  }),
)

router.patch(
  '/team/:id',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const body = teamMemberFieldsSchema.partial().parse(req.body)
    const member = await TeamMember.findById(req.params.id)
    if (!member) throw ApiError.notFound('Team member not found.')
    Object.assign(member, body)
    await member.save()
    await AuditLog.create({ actor: String(req.userId), action: 'admin.team-member.update', resource: 'TeamMember', resourceId: req.params.id })
    res.json(ok({ member: serializeTeamMember(member) }, 'Team member updated.'))
  }),
)

router.delete(
  '/team/:id',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const member = await TeamMember.findByIdAndDelete(req.params.id)
    if (!member) throw ApiError.notFound('Team member not found.')
    await AuditLog.create({ actor: String(req.userId), action: 'admin.team-member.delete', resource: 'TeamMember', resourceId: req.params.id })
    res.json(ok({ id: req.params.id }, 'Team member deleted.'))
  }),
)

router.get(
  '/resources',
  asyncHandler(async (req: AReq, res) => {
    const { q, page = '1', pageSize = '20' } = req.query as Record<string, string>
    const filter: Record<string, unknown> = {}
    if (q) filter.$or = [{ title: { $regex: q, $options: 'i' } }, { slug: { $regex: q, $options: 'i' } }]
    const pageNum = Math.max(1, Number(page) || 1)
    const size = Math.min(50, Math.max(1, Number(pageSize) || 20))
    const total = await Resource.countDocuments(filter)
    const items = await Resource.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean()
    res.json(ok({ resources: items.map((r) => ({ ...r, id: String(r._id) })), total, page: pageNum, pageSize: size }))
  }),
)

router.post(
  '/resources',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const body = resourceSchema.parse(req.body)
    const existing = await Resource.findOne({ slug: body.slug }).lean()
    if (existing) throw ApiError.conflict('A resource with this slug already exists.', 'SLUG_TAKEN')
    const resource = await Resource.create({ ...body, published: body.published ?? false, publishedAt: body.published ? new Date() : null })
    await AuditLog.create({ actor: String(req.userId), action: 'admin.resource.create', resource: 'Resource', resourceId: String(resource._id) })
    res.status(201).json(ok({ resource: { ...resource.toObject(), id: String(resource._id) } }, 'Resource created.'))
  }),
)

router.patch(
  '/resources/:id',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const body = resourceSchema.partial().parse(req.body)
    const resource = await Resource.findById(req.params.id)
    if (!resource) throw ApiError.notFound('Resource not found.')
    Object.assign(resource, body)
    if (body.published !== undefined) {
      resource.published = body.published
      const mutableResource = resource as unknown as { publishedAt: Date | null }
      mutableResource.publishedAt = body.published ? (mutableResource.publishedAt ?? new Date()) : null
    }
    await resource.save()
    await AuditLog.create({ actor: String(req.userId), action: 'admin.resource.update', resource: 'Resource', resourceId: req.params.id })
    res.json(ok({ resource: { ...resource.toObject(), id: String(resource._id) } }, 'Resource updated.'))
  }),
)

router.delete(
  '/resources/:id',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    await Resource.deleteOne({ _id: req.params.id })
    await AuditLog.create({ actor: String(req.userId), action: 'admin.resource.delete', resource: 'Resource', resourceId: req.params.id })
    res.json(ok({ id: req.params.id }, 'Resource deleted.'))
  }),
)

router.get(
  '/analytics',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const { from, to, groupBy = 'day' } = req.query as Record<string, string>
    const db = mongoose.connection
    const match: Record<string, unknown> = {}
    if (from) match.createdAt = { $gte: new Date(from) }
    if (to) match.createdAt = { ...(match.createdAt as Record<string, Date>), $lte: new Date(to) }
    const format = groupBy === 'month' ? '%Y-%m' : '%Y-%m-%d'

    const summary = await Promise.all([
      db.collection('users').aggregate([{ $match: match }, { $group: { _id: { $dateToString: { format, date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]).toArray(),
      db.collection('appointments').aggregate([{ $match: match }, { $group: { _id: { $dateToString: { format, date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]).toArray(),
      db.collection('checkins').aggregate([{ $match: match }, { $group: { _id: { $dateToString: { format, date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]).toArray(),
    ])

    res.json(
      ok({
        users: summary[0].map((r) => ({ bucket: r._id as string, count: r.count as number })),
        appointments: summary[1].map((r) => ({ bucket: r._id as string, count: r.count as number })),
        checkIns: summary[2].map((r) => ({ bucket: r._id as string, count: r.count as number })),
      }),
    )
  }),
)

router.get(
  '/audit-logs',
  requireAdminOnly,
  asyncHandler(async (req: AReq, res) => {
    const { page = '1', pageSize = '30' } = req.query as Record<string, string>
    const pageNum = Math.max(1, Number(page) || 1)
    const size = Math.min(100, Math.max(1, Number(pageSize) || 30))
    const total = await AuditLog.countDocuments()
    const logs = await AuditLog.find().sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean()
    res.json(ok({ logs, total, page: pageNum, pageSize: size }))
  }),
)

export default router
router.get('/system/status', requireAdminOnly, asyncHandler(async (_req: AReq, res) => {
  const stats = await Promise.all([
    User.estimatedDocumentCount(),
    Professional.estimatedDocumentCount(),
    Appointment.estimatedDocumentCount(),
    Resource.estimatedDocumentCount(),
  ])
  res.json(ok({
    users: stats[0],
    professionals: stats[1],
    appointments: stats[2],
    resources: stats[3],
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  }))
}))
