import { Link } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { formatDate } from '../lib/format'
import { useCallNotes } from '../services/callNotes'

export default function CallNotesPanel({ href }: { href: string }) {
  const { data, isLoading } = useCallNotes()
  const notes = (data?.data.notes ?? []).slice(0, 2)

  return (
    <Card className="mt-6">
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4 text-hub-primary" />Private call notes</CardTitle>
        <Link to={href} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-hub-text hover:border-hub-primary/50 hover:text-hub-primary">View all</Link>
      </CardHeader>
      <CardContent>
        {isLoading ? <p className="text-sm text-hub-muted">Loading notes…</p> : notes.length ? (
          <div className="space-y-3">
            {notes.map((note) => (
              <div key={note.id} className="rounded-xl border border-slate-100 p-3">
                <p className="text-xs text-hub-muted">{note.participantName} · {formatDate(note.date)}</p>
                <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-hub-text">{note.body}</p>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-hub-muted">Notes you take during a call will appear here.</p>}
      </CardContent>
    </Card>
  )
}
