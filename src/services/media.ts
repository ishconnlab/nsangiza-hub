import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { get, post } from '../lib/api'
import type { MediaAsset } from '../types'

export const mediaKeys = {
  admin: ['admin', 'media'] as const,
}

export function useAdminMedia() {
  return useQuery({
    queryKey: mediaKeys.admin,
    queryFn: () => get<{ assets: MediaAsset[] }>('/admin/media'),
    staleTime: 60_000,
  })
}

export function useUploadMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ fileName, dataUrl }: { fileName: string; dataUrl: string }) =>
      post<{ asset: MediaAsset }>('/admin/media/upload', { fileName, dataUrl }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mediaKeys.admin })
    },
  })
}
