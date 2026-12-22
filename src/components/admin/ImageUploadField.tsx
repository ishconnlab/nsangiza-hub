import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { ApiError } from '../../lib/api'
import { useAdminMedia, useUploadMedia } from '../../services/media'
import type { MediaAsset } from '../../types'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { Input } from '../ui/input'
import { Label } from '../ui/label'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read the selected image.'))
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

export function ImageUploadButton({
  onUploaded,
  label = 'Upload image',
}: {
  onUploaded?: (asset: MediaAsset) => void
  label?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadMedia()

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    try {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error('Choose a JPG, PNG or WebP image.')
        return
      }
      if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
        toast.error('Choose an image no larger than 5 MB.')
        return
      }

      const dataUrl = await readFileAsDataUrl(file)
      const result = await upload.mutateAsync({ fileName: file.name, dataUrl })
      toast.success('Image uploaded.')
      onUploaded?.(result.data.asset)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not upload the image.')
    } finally {
      input.value = ''
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        className="hidden"
        onChange={(event) => void handleFileChange(event)}
      />
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={upload.isPending}>
        <Upload className="mr-1.5 h-4 w-4" />
        {upload.isPending ? 'Uploading…' : label}
      </Button>
    </>
  )
}

export function ImageUploadField({
  id,
  label,
  value,
  onChange,
  hint,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
}) {
  const [libraryOpen, setLibraryOpen] = useState(false)
  const { data, isLoading, isError, error } = useAdminMedia()
  const assets = data?.data.assets ?? []

  function choose(asset: MediaAsset) {
    onChange(asset.secureUrl)
    setLibraryOpen(false)
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {value ? (
        <img src={value} alt="" className="h-36 w-full rounded-xl border border-slate-200 bg-slate-50 object-cover" />
      ) : null}
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={500}
        placeholder="Paste a secure image URL or upload an image"
      />
      <div className="flex flex-wrap gap-2">
        <ImageUploadButton onUploaded={choose} />
        <Button type="button" variant="outline" onClick={() => setLibraryOpen(true)} disabled={isLoading || isError || assets.length === 0}>
          <ImagePlus className="mr-1.5 h-4 w-4" />
          Choose from library
        </Button>
      </div>
      <p className="text-xs text-hub-muted">{hint ?? 'JPG, PNG or WebP; maximum 5 MB.'}</p>
      {isError ? (
        <p role="alert" className="text-xs text-hub-danger">
          {error instanceof ApiError ? error.message : 'The image library could not be loaded.'}
        </p>
      ) : null}
      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Choose an image</DialogTitle>
            <DialogDescription>Select an image from the admin media library.</DialogDescription>
          </DialogHeader>
          {assets.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => choose(asset)}
                  className="overflow-hidden rounded-xl border border-slate-200 text-left transition-colors hover:border-hub-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hub-primary"
                >
                  <img src={asset.secureUrl} alt={asset.originalName} className="aspect-[4/3] w-full bg-slate-50 object-cover" />
                  <span className="block truncate px-2 py-1.5 text-xs text-hub-text">{asset.originalName}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-hub-background p-5 text-sm text-hub-muted">
              {isLoading ? 'Loading images…' : 'No images have been uploaded yet.'}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
