import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { PageHeader } from '../../components/PageHeader'
import { ApiError } from '../../lib/api'
import { useCreateSeminar } from '../../services/marketplace'

export default function AdminSeminars() {
  const create = useCreateSeminar()
  const [category, setCategory] = useState<'business' | 'psychology'>('psychology')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    try {
      await create.mutateAsync({
        title: String(values.get('title')),
        topic: String(values.get('topic')),
        category,
        date: new Date(`${date}T${time}:00+02:00`).toISOString(),
        time,
        speaker: String(values.get('speaker')),
        price: Number(values.get('price')),
        capacity: Number(values.get('capacity')),
        joinUrl: String(values.get('joinUrl') || ''),
      })
      event.currentTarget.reset()
      setDate('')
      setTime('')
      toast.success('Seminar created.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not create seminar.')
    }
  }

  return (
    <div>
      <PageHeader title="Create a seminar" description="Schedule weekly business or psychology collective classes. Attendees pay individually before joining." />
      <Card>
        <CardContent className="p-5">
          <form onSubmit={(event) => void submit(event)} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="seminar-title">Title</Label><Input id="seminar-title" name="title" required maxLength={160} /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="seminar-topic">Topic</Label><Input id="seminar-topic" name="topic" required maxLength={500} /></div>
            <div className="space-y-1.5"><Label>Section</Label><Select value={category} onValueChange={(value) => setCategory(value as typeof category)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="psychology">Psychology Matters</SelectItem><SelectItem value="business">Business</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label htmlFor="seminar-speaker">Speaker</Label><Input id="seminar-speaker" name="speaker" required maxLength={120} /></div>
            <div className="space-y-1.5"><Label htmlFor="seminar-date">Date</Label><Input id="seminar-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></div>
            <div className="space-y-1.5"><Label htmlFor="seminar-time">Time (Rwanda)</Label><Input id="seminar-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></div>
            <div className="space-y-1.5"><Label htmlFor="seminar-price">Price per person (RWF)</Label><Input id="seminar-price" name="price" type="number" min={1} step={1} required /></div>
            <div className="space-y-1.5"><Label htmlFor="seminar-capacity">Seats</Label><Input id="seminar-capacity" name="capacity" type="number" min={1} max={10000} step={1} required /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="seminar-link">Join link (optional; revealed after payment)</Label><Input id="seminar-link" name="joinUrl" type="url" /></div>
            <div className="sm:col-span-2"><Button type="submit" disabled={create.isPending}>{create.isPending ? 'Creating…' : 'Create seminar'}</Button></div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
