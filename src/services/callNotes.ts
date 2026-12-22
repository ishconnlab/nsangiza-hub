import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest, del, get } from '../lib/api'
import type { CallNote } from '../types'

export const callNoteKeys = {
  all: ['call-notes'] as const,
  appointment: (appointmentId: string) => ['call-notes', 'appointment', appointmentId] as const,
}

export function useCallNotes() {
  return useQuery({
    queryKey: callNoteKeys.all,
    queryFn: () => get<{ notes: CallNote[] }>('/call-notes'),
  })
}

export function useCallNote(appointmentId: string) {
  return useQuery({
    queryKey: callNoteKeys.appointment(appointmentId),
    queryFn: () => get<{ note: { id: string; body: string; updatedAt: string } | null }>(`/call-notes/${appointmentId}`),
    enabled: Boolean(appointmentId),
  })
}

export function useSaveCallNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ appointmentId, body }: { appointmentId: string; body: string }) =>
      apiRequest<{ note: { id: string; body: string; updatedAt: string } }>(`/call-notes/${appointmentId}`, { method: 'PUT', body: { body } }),
    onSuccess: (result, variables) => {
      queryClient.setQueryData(callNoteKeys.appointment(variables.appointmentId), { success: true, data: { note: result.data.note } })
      void queryClient.invalidateQueries({ queryKey: callNoteKeys.all })
    },
  })
}

export function useDeleteCallNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (noteId: string) => del(`/call-notes/${noteId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: callNoteKeys.all })
      void queryClient.invalidateQueries({ queryKey: ['call-notes', 'appointment'] })
    },
  })
}
