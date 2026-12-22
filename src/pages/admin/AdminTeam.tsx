import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { ConfirmDialog } from '../../components/ui/confirm-dialog'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { EmptyState, Loading, PageHeader } from '../../components/PageHeader'
import { ImageUploadField } from '../../components/admin/ImageUploadField'
import { ApiError } from '../../lib/api'
import { initials } from '../../lib/format'
import {
  useAdminTeamMembers,
  useCreateTeamMember,
  useDeleteTeamMember,
  useUpdateTeamMember,
} from '../../services/team'
import type { TeamMember, TeamMemberInput } from '../../types'

const EMPTY_DRAFT: TeamMemberInput = {
  name: '',
  title: '',
  bio: '',
  imageUrl: '',
  order: 0,
  published: false,
}

export default function AdminTeam() {
  const { data, isLoading, isError } = useAdminTeamMembers()
  const create = useCreateTeamMember()
  const update = useUpdateTeamMember()
  const remove = useDeleteTeamMember()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [draft, setDraft] = useState<TeamMemberInput>(EMPTY_DRAFT)
  const [busy, setBusy] = useState(false)
  const members = data?.data.members ?? []
  const deletingMember = members.find((member) => member.id === deleteId)

  function startCreate() {
    setEditingId(null)
    setDraft(EMPTY_DRAFT)
    setDialogOpen(true)
  }

  function startEdit(member: TeamMember) {
    setEditingId(member.id)
    setDraft({
      name: member.name,
      title: member.title,
      bio: member.bio,
      imageUrl: member.imageUrl,
      order: member.order,
      published: member.published,
    })
    setDialogOpen(true)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, body: draft })
        toast.success('Team profile updated.')
      } else {
        await create.mutateAsync(draft)
        toast.success('Team profile created.')
      }
      setDialogOpen(false)
      setEditingId(null)
      setDraft(EMPTY_DRAFT)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not save the team profile.')
    } finally {
      setBusy(false)
    }
  }

  async function togglePublished(member: TeamMember) {
    try {
      await update.mutateAsync({ id: member.id, body: { published: !member.published } })
      toast.success(member.published ? 'Team profile unpublished.' : 'Team profile published.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not change the profile visibility.')
    }
  }

  async function deleteMember() {
    if (!deleteId) return
    try {
      await remove.mutateAsync(deleteId)
      toast.success('Team profile deleted.')
      setDeleteId(null)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not delete the team profile.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Team profiles"
        description="Manage the Nsangiza Hub staff profiles shown on the public landing page."
        actions={<Button onClick={startCreate}><Plus className="mr-1.5 h-4 w-4" />Add team member</Button>}
      />

      {isLoading ? (
        <Loading label="Loading team profiles…" />
      ) : isError ? (
        <EmptyState title="Could not load team profiles" description="Please try again shortly." />
      ) : members.length === 0 ? (
        <EmptyState title="No team profiles yet" description="Add a profile to introduce the people behind Nsangiza Hub." action={<Button onClick={startCreate}><Plus className="mr-1.5 h-4 w-4" />Add team member</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <Card key={member.id} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-hub-primary-light font-semibold text-hub-primary">
                    {member.imageUrl ? (
                      <img src={member.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : initials(member.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-hub-text">{member.name}</h2>
                      <Badge variant={member.published ? 'success' : 'secondary'}>{member.published ? 'Published' : 'Draft'}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-medium text-hub-primary">{member.title}</p>
                    <p className="mt-1 text-xs text-hub-muted">Display order: {member.order}</p>
                  </div>
                </div>
                {member.bio ? <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-hub-muted">{member.bio}</p> : null}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Button size="sm" variant="ghost" onClick={() => void togglePublished(member)}>
                    {member.published ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => startEdit(member)}>
                    <Pencil className="mr-1.5 h-3.5 w-3.5" />Edit
                  </Button>
                  <Button size="sm" variant="ghost" className="ml-auto text-hub-danger" onClick={() => setDeleteId(member.id)}>
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit team profile' : 'Add team member'}</DialogTitle>
            <DialogDescription>Only published profiles appear on the public landing page.</DialogDescription>
          </DialogHeader>
          <form id="team-member-form" onSubmit={(event) => void save(event)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="team-name">Name</Label>
              <Input id="team-name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} minLength={2} maxLength={80} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="team-title">Role or title</Label>
              <Input id="team-title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} minLength={2} maxLength={100} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="team-bio">Short introduction</Label>
              <Textarea id="team-bio" value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} maxLength={600} rows={4} />
              <p className="text-right text-xs text-hub-muted">{draft.bio.length}/600</p>
            </div>
            <ImageUploadField
              id="team-image"
              label="Profile photo"
              value={draft.imageUrl}
              onChange={(imageUrl) => setDraft({ ...draft, imageUrl })}
              hint="Use a secure HTTPS URL, a public image under /images/, or upload a JPG, PNG or WebP file."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="team-order">Display order</Label>
                <Input id="team-order" type="number" min={0} max={1000} step={1} value={draft.order} onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })} />
              </div>
              <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-hub-text">
                <input type="checkbox" checked={draft.published} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} className="h-4 w-4 accent-hub-primary" />
                Publish on landing page
              </label>
            </div>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" form="team-member-form" disabled={busy || !draft.name.trim() || !draft.title.trim()}>
              {busy ? 'Saving…' : editingId ? 'Save changes' : 'Create profile'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Delete team profile?"
        description={`This removes ${deletingMember?.name ?? 'this profile'} from the site. This action cannot be undone.`}
        confirmLabel="Delete profile"
        tone="danger"
        loading={remove.isPending}
        onConfirm={() => void deleteMember()}
      />
    </div>
  )
}
