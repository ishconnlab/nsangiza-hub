import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const bookSchema = new Schema(
  {
    category: { type: String, enum: ['business', 'psychology'], required: true, index: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, default: '' },
    description: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    price: { type: Number, required: true, min: 1 },
    fileUrl: { type: String, default: '' },
    samplePages: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export type BookSchema = InferSchemaType<typeof bookSchema>
export type BookDocument = HydratedDocument<BookSchema>

const Book = model('Book', bookSchema)
export default Book
