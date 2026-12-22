import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const paymentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceType: { type: String, enum: ['professional', 'book', 'seminar'], required: true },
    serviceId: { type: Schema.Types.ObjectId, required: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ['momo', 'card'], required: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending', index: true },
    providerReference: { type: String, default: undefined },
    failureReason: { type: String, default: '' },
  },
  { timestamps: true },
)

paymentSchema.index({ providerReference: 1 }, { unique: true, sparse: true })

export type PaymentSchema = InferSchemaType<typeof paymentSchema>
export type PaymentDocument = HydratedDocument<PaymentSchema>

const Payment = model('Payment', paymentSchema)
export default Payment
