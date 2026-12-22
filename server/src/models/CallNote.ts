import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const callNoteSchema = new Schema(
  {
    appointment: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, maxlength: 10_000 },
  },
  { timestamps: true },
)

callNoteSchema.index({ appointment: 1, owner: 1 }, { unique: true })
callNoteSchema.index({ owner: 1, updatedAt: -1 })

export type CallNoteSchema = InferSchemaType<typeof callNoteSchema>
export type CallNoteDocument = HydratedDocument<CallNoteSchema>

const CallNote = model('CallNote', callNoteSchema)
export default CallNote
