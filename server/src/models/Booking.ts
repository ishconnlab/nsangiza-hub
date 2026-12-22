import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const bookingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    professional: { type: Schema.Types.ObjectId, ref: 'Professional', default: null },
    seminar: { type: Schema.Types.ObjectId, ref: 'Seminar', default: null },
    payment: { type: Schema.Types.ObjectId, ref: 'Payment', required: true, unique: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true },
)

bookingSchema.index({ user: 1, seminar: 1 }, { unique: true, partialFilterExpression: { seminar: { $type: 'objectId' } } })

export type BookingSchema = InferSchemaType<typeof bookingSchema>
export type BookingDocument = HydratedDocument<BookingSchema>

const Booking = model('Booking', bookingSchema)
export default Booking
