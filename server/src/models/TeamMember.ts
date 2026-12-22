import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const teamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    bio: { type: String, default: '', trim: true, maxlength: 600 },
    imageUrl: { type: String, default: '', trim: true, maxlength: 500 },
    order: { type: Number, default: 0, min: 0, max: 1000 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export type TeamMemberSchema = InferSchemaType<typeof teamMemberSchema>
export type TeamMemberDocument = HydratedDocument<TeamMemberSchema>

const TeamMember = model('TeamMember', teamMemberSchema)
export default TeamMember
