import { Image as ImageIcon } from 'lucide-react'
import { Card, CardContent } from '../../components/ui/card'
import { EmptyState, Loading, PageHeader } from '../../components/PageHeader'
import { ImageUploadButton } from '../../components/admin/ImageUploadField'
import { useAdminMedia } from '../../services/media'

export default function AdminMedia() {
  const { data, isLoading, isError } = useAdminMedia()
  const assets = data?.data.assets ?? []

  return (
    <div>
      <PageHeader
        title="Media library"
        description="Upload images and reuse them in team profiles and resource covers."
        actions={<ImageUploadButton />}
      />
      {isLoading ? (
        <Loading label="Loading images…" />
      ) : isError ? (
        <EmptyState title="Could not load the media library" description="Please try again shortly." />
      ) : assets.length === 0 ? (
        <EmptyState
          title="No images yet"
          description="Upload a JPG, PNG or WebP image up to 5 MB. It will be available to use in team profiles and resources."
          action={<ImageUploadButton />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {assets.map((asset) => (
            <Card key={asset.id} className="overflow-hidden rounded-2xl">
              <img src={asset.secureUrl} alt={asset.originalName} className="aspect-[4/3] w-full bg-slate-50 object-cover" />
              <CardContent className="p-4">
                <p className="truncate text-sm font-semibold text-hub-text">{asset.originalName}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-hub-muted">
                  <ImageIcon className="h-3.5 w-3.5" />
                  {asset.width} × {asset.height} · {asset.format.toUpperCase()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
