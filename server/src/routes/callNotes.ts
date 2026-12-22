import { Router } from 'express'
import { z } from 'zod'
import { ApiError, asyncHandler } from '../lib/errors'
import { ok } from '../lib/response'
import { requireAuth, type AuthedRequest } from '../middleware/auth'
import Appointment from '../models/Appointment'
import CallNote from '../models/CallNote'
import Professional from '../models/Professional'
import User from '../models/User'

const router = Router()
router.use(requireAuth)

async function authorizedCall(appointmentId: string, userId: string) {
  const [appointment, actor] = await Promise.all([
    Appointment.findById(appointmentId).select('user professional professionalName type date status').lean(),
    User.findById(userId).select('role').lean(),
  ])
  if (!appointment || !actor) throw ApiError.notFound('Call session not found.')
  if (!['Audio call', 'Video call'].includes(appointment.type)) throw ApiError.badRequest('Notes are available for audio and video calls.')
  if (!['confirmed', 'completed'].includes(appointment.status)) throw ApiError.forbidden('This call session is not available.')

  let isParticipant = String(appointment.user) === userId
  if (actor.role === 'PROFESSIONAL') {
    const profile = await Professional.findOne({ user: userId }).select('_id').lean()
    isParticipant = Boolean(profile && String(appointment.professional) === String(profile._id))
  }
  if (!isParticipant || !['USER', 'PROFESSIONAL'].includes(actor.role)) throw ApiError.forbidden()
  return { appointment, role: actor.role }
}

router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const actor = await User.findById(req.userId).select('role').lean()
    if (!actor || !['USER', 'PROFESSIONAL'].includes(actor.role)) throw ApiError.forbidden()

    const notes = await CallNote.find({ owner: req.userId }).sort({ updatedAt: -1 }).limit(200).lean()
    const appointmentIds = [...new Set(notes.map((note) => String(note.appointment)))]
    const appointments = appointmentIds.length
      ? await Appointment.find({ _id: { $in: appointmentIds } }).select('user professional professionalName type date').lean()
      : []
    const appointmentById = new Map(appointments.map((appointment) => [String(appointment._id), appointment]))
    const clientIds = actor.role === 'PROFESSIONAL'
      ? [...new Set(appointments.map((appointment) => String(appointment.user)))]
      : []
    const clients = clientIds.length ? await User.find({ _id: { $in: clientIds } }).select('displayName').lean() : []
    const clientNames = new Map(clients.map((client) => [String(client._id), client.displayName]))

    res.json(ok({ notes: notes.flatMap((note) => {
      const appointment = appointmentById.get(String(note.appointment))
      if (!appointment) return []
      return [{
        id: String(note._id),
        appointmentId: String(appointment._id),
        body: note.body,
        date: appointment.date,
        type: appointment.type,
        participantName: actor.role === 'PROFESSIONAL'
          ? clientNames.get(String(appointment.user)) ?? 'Client'
          : appointment.professionalName || 'Professional',
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
      }]
    }) }))
  }),
)

router.get(
  '/:appointmentId',
  asyncHandler(async (req: AuthedRequest, res) => {
    await authorizedCall(req.params.appointmentId, req.userId!)
    const note = await CallNote.findOne({ appointment: req.params.appointmentId, owner: req.userId }).lean()
    res.json(ok({ note: note ? { id: String(note._id), body: note.body, updatedAt: note.updatedAt } : null }))
  }),
)

router.put(
  '/:appointmentId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { appointment } = await authorizedCall(req.params.appointmentId, req.userId!)
    const body = z.object({ body: z.string().trim().min(1).max(10_000) }).parse(req.body)
    const note = await CallNote.findOneAndUpdate(
      { appointment: appointment._id, owner: req.userId },
      { $set: { body: body.body }, $setOnInsert: { appointment: appointment._id, owner: req.userId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean()
    res.json(ok({ note: { id: String(note!._id), body: note!.body, updatedAt: note!.updatedAt } }, 'Call note saved.'))
  }),
)

router.delete(
  '/:noteId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const deleted = await CallNote.findOneAndDelete({ _id: req.params.noteId, owner: req.userId }).lean()
    if (!deleted) throw ApiError.notFound('Call note not found.')
    res.json(ok({ id: String(deleted._id) }, 'Call note deleted.'))
  }),
)

export default router
