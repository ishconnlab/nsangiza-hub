import { Router } from 'express'
import { asyncHandler } from '../lib/errors'
import { ok } from '../lib/response'
import TeamMember from '../models/TeamMember'

const router = Router()

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const members = await TeamMember.find({ published: true })
      .sort({ order: 1, name: 1 })
      .select('name title bio imageUrl order')
      .lean()

    res.json(ok({
      members: members.map((member) => ({
        id: String(member._id),
        name: member.name,
        title: member.title,
        bio: member.bio,
        imageUrl: member.imageUrl,
        order: member.order,
      })),
    }))
  }),
)

export default router
