import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const seminarSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    category: { type: String, enum: ['business', 'psychology'], required: true, index: true },
    date: { type: Date, required: true, index: true },
    time: { type: String, required: true },
    speaker: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    capacity: { type: Number, required: true, min: 1 },
    seatsReserved: { type: Number, default: 0, min: 0 },
    joinUrl: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export type SeminarSchema = InferSchemaType<typeof seminarSchema>
export type SeminarDocument = HydratedDocument<SeminarSchema>

const Seminar = model('Seminar', seminarSchema)
export default Seminar
