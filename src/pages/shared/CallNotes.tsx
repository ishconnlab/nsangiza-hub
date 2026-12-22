import { useState } from 'react'
import { Copy, FileText, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { EmptyState, Loading, PageHeader } from '../../components/PageHeader'
import { formatDate, formatTime } from '../../lib/format'
import { useCallNotes, useDeleteCallNote } from '../../services/callNotes'
import { ApiError } from '../../lib/api'

export default function CallNotes() {
  const { data, isLoading } = useCallNotes()
  const deleteNote = useDeleteCallNote()
  const [deletingId, setDeletingId] = useState('')
  const notes = data?.data.notes ?? []

  async function copyNote(body: string) {
    try {
      await navigator.clipboard.writeText(body)
      toast.success('Note copied.')
    } catch {
      toast.error('Could not copy this note. Check your browser clipboard permission.')
    }
  }

  async function removeNote(noteId: string) {
    setDeletingId(noteId)
    try {
      await deleteNote.mutateAsync(noteId)
      toast.success('Note deleted.')
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete this note.')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div>
      <PageHeader title="Private call notes" description="Review, copy, or delete notes you took during your calls. Only you can see these notes." />
      {isLoading ? <Loading label="Loading your call notes…" /> : notes.length === 0 ? (
        <EmptyState title="No call notes yet" description="Notes saved during your audio and video calls will appear here." />
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <Card key={note.id}>
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-2 font-semibold text-hub-text"><FileText className="h-4 w-4 shrink-0 text-hub-primary" />{note.participantName}</h2>
                    <p className="mt-1 text-xs text-hub-muted">{note.type} · {formatDate(note.date)} at {formatTime(note.date)} · Updated {formatDate(note.updatedAt)}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" onClick={() => void copyNote(note.body)}><Copy className="h-4 w-4" />Copy</Button>
                    <Button size="sm" variant="danger" onClick={() => void removeNote(note.id)} disabled={deletingId === note.id} aria-label="Delete note"><Trash2 className="h-4 w-4" />{deletingId === note.id ? 'Deleting…' : 'Delete'}</Button>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-hub-text">{note.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
