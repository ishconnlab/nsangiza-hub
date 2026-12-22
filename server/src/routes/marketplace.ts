import { Router } from 'express'
import { z } from 'zod'
import { ApiError, asyncHandler } from '../lib/errors'
import { ok } from '../lib/response'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth'
import Booking from '../models/Booking'
import Book from '../models/Book'
import Payment from '../models/Payment'
import Professional from '../models/Professional'
import Seminar from '../models/Seminar'

const router = Router()
router.use(requireAuth)
const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID.')

const psychoBook = {
  category: 'psychology' as const,
  title: 'PsychoBook',
  author: 'Nsangiza Hub',
  description: "Ubumenyi bw'ibanze bujyanye na Psychology. Igitabo cyo gufasha abasomyi gusobanukirwa n'ubuzima bwo mu mutwe.",
  coverUrl: '/images/cover-calm.jpg',
  price: 4000,
  fileUrl: '',
  samplePages: [
    'Psychology studies how people think, feel and behave. Learning about it can help us understand ourselves and support one another.',
    "Kwita ku buzima bwo mu mutwe ni ingenzi. Kuganira n'umuntu wizewe bishobora kuba intambwe nziza.",
  ],
  active: true,
  featured: true,
}

router.get(
  '/books',
  asyncHandler(async (_req, res) => {
    await Book.updateOne({ title: 'PsychoBook' }, { $set: { ...psychoBook, price: 4000 } }, { upsert: true })
    const books = await Book.find({ active: true }).select('-fileUrl').sort({ featured: -1, title: 1 }).lean()
    res.json(ok({ books }))
  }),
)

router.get(
  '/seminars',
  asyncHandler(async (req, res) => {
    const category = z.enum(['business', 'psychology']).optional().parse(req.query.category)
    const seminars = await Seminar.find({ active: true, date: { $gte: new Date() }, ...(category ? { category } : {}) })
      .select('-joinUrl')
      .sort({ date: 1 })
      .lean()
    res.json(ok({ seminars: seminars.map((s) => ({ ...s, seatsAvailable: Math.max(0, s.capacity - s.seatsReserved) })) }))
  }),
)

router.post(
  '/payments',
  asyncHandler(async (req: AuthedRequest, _res) => {
    const body = z.object({
      serviceType: z.enum(['professional', 'book', 'seminar']),
      serviceId: objectIdSchema,
      method: z.enum(['momo', 'card']),
    }).parse(req.body)
    let amount: number
    if (body.serviceType === 'professional') {
      const professional = await Professional.findById(body.serviceId).select('pricePerSession active verification').lean()
      if (!professional || !professional.active || professional.verification.status !== 'Approved') throw ApiError.notFound('Professional not found.')
      amount = professional.pricePerSession
    } else if (body.serviceType === 'book') {
      const book = await Book.findById(body.serviceId).select('price active').lean()
      if (!book || !book.active) throw ApiError.notFound('Book not found.')
      amount = book.price
    } else {
      const seminar = await Seminar.findById(body.serviceId).select('price active').lean()
      if (!seminar || !seminar.active) throw ApiError.notFound('Seminar not found.')
      amount = seminar.price
    }
    if (!Number.isSafeInteger(amount) || amount < 1) throw ApiError.badRequest('This service does not have a valid RWF price yet.')

    const existingFailed = await Payment.findOne({
      user: req.userId,
      serviceType: body.serviceType,
      serviceId: body.serviceId,
      amount,
      method: body.method,
      status: 'failed',
    }).sort({ createdAt: -1 }).lean()
    if (existingFailed) {
      throw new ApiError(503, 'Payment is not available yet. Please configure a verified payment provider.', 'PAYMENT_NOT_CONFIGURED')
    }

    await Payment.create({
      user: req.userId,
      serviceType: body.serviceType,
      serviceId: body.serviceId,
      amount,
      method: body.method,
      status: 'failed',
      failureReason: 'Payment provider is not configured.',
    })
    throw new ApiError(503, 'Payment is not available yet. Please pay first to continue / Nyamuneka wishyure mbere yo gukomeza.', 'PAYMENT_NOT_CONFIGURED')
  }),
)

router.get(
  '/payments',
  asyncHandler(async (req: AuthedRequest, res) => {
    const payments = await Payment.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100).lean()
    res.json(ok({ payments }))
  }),
)

router.get(
  '/books/:id/access',
  asyncHandler(async (req: AuthedRequest, res) => {
    const bookId = objectIdSchema.parse(req.params.id)
    const book = await Book.findById(bookId).lean()
    if (!book || !book.active) throw ApiError.notFound('Book not found.')
    const payment = await Payment.exists({ user: req.userId, serviceType: 'book', serviceId: book._id, amount: book.price, status: 'paid' })
    if (!payment) throw ApiError.forbidden('Please pay first to continue / Nyamuneka wishyure mbere yo gukomeza.')
    if (!book.fileUrl) throw ApiError.notFound('The book file has not been uploaded yet.')
    res.json(ok({ fileUrl: book.fileUrl }))
  }),
)

router.post(
  '/seminars/:id/register',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = z.object({ paymentId: z.string().min(1) }).parse(req.body)
    const seminarId = objectIdSchema.parse(req.params.id)
    const seminar = await Seminar.findOne({ _id: seminarId, active: true })
    if (!seminar) throw ApiError.notFound('Seminar not found.')
    const payment = await Payment.findOne({
      _id: body.paymentId,
      user: req.userId,
      serviceType: 'seminar',
      serviceId: seminar._id,
      amount: seminar.price,
      status: 'paid',
    }).lean()
    if (!payment) throw ApiError.forbidden('Please pay first to continue / Nyamuneka wishyure mbere yo gukomeza.')
    const alreadyBooked = await Booking.exists({ user: req.userId, seminar: seminar._id })
    if (alreadyBooked) throw ApiError.badRequest('You already have a booking for this seminar.')
    if (seminar.seatsReserved >= seminar.capacity) throw ApiError.badRequest('This seminar is full.')
    const reserved = await Seminar.findOneAndUpdate(
      { _id: seminar._id, active: true, $expr: { $lt: ['$seatsReserved', '$capacity'] } },
      { $inc: { seatsReserved: 1 } },
      { new: true },
    )
    if (!reserved) throw ApiError.badRequest('This seminar is full.')
    let booking
    try {
      booking = await Booking.create({ user: req.userId, seminar: seminar._id, payment: payment._id, status: 'confirmed' })
    } catch (error) {
      await Seminar.updateOne({ _id: seminar._id }, { $inc: { seatsReserved: -1 } })
      throw error
    }
    res.status(201).json(ok({ booking, joinUrl: reserved.joinUrl }, 'Seminar registration confirmed.'))
  }),
)

router.get(
  '/bookings',
  asyncHandler(async (req: AuthedRequest, res) => {
    const bookings = await Booking.find({ user: req.userId })
      .populate('seminar', 'title topic date time speaker joinUrl')
      .populate('professional', 'name providerType')
      .populate('payment', 'amount status')
      .sort({ createdAt: -1 })
      .lean()
    res.json(ok({ bookings }))
  }),
)

const seminarSchema = z.object({
  title: z.string().trim().min(2).max(160),
  topic: z.string().trim().min(2).max(500),
  category: z.enum(['business', 'psychology']),
  date: z.string().datetime(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  speaker: z.string().trim().min(2).max(120),
  price: z.number().int().min(1),
  capacity: z.number().int().min(1).max(10000),
  joinUrl: z.string().url().optional().or(z.literal('')),
})

router.post(
  '/admin/seminars',
  requireRole('ADMIN', 'SUPER_ADMIN'),
  asyncHandler(async (req, res) => {
    const body = seminarSchema.parse(req.body)
    if (new Date(body.date).getTime() <= Date.now()) throw ApiError.badRequest('Seminar date must be in the future.')
    const seminar = await Seminar.create({ ...body, date: new Date(body.date) })
    res.status(201).json(ok({ seminar }, 'Seminar created.'))
  }),
)

export default router
