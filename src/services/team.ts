import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { del, get, patch, post } from '../lib/api'
import type { TeamMember, TeamMemberInput } from '../types'

export const teamKeys = {
  public: ['team-members'] as const,
  admin: ['admin', 'team-members'] as const,
}

export function useTeamMembers() {
  return useQuery({
    queryKey: teamKeys.public,
    queryFn: () => get<{ members: TeamMember[] }>('/team'),
    staleTime: 60_000,
  })
}

export function useAdminTeamMembers() {
  return useQuery({
    queryKey: teamKeys.admin,
    queryFn: () => get<{ members: TeamMember[] }>('/admin/team'),
  })
}

export function useCreateTeamMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: TeamMemberInput) => post<{ member: TeamMember }>('/admin/team', body),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: teamKeys.admin }),
        queryClient.invalidateQueries({ queryKey: teamKeys.public }),
      ])
    },
  })
}

export function useUpdateTeamMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<TeamMemberInput> }) => patch<{ member: TeamMember }>(`/admin/team/${id}`, body),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: teamKeys.admin }),
        queryClient.invalidateQueries({ queryKey: teamKeys.public }),
      ])
    },
  })
}

export function useDeleteTeamMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => del(`/admin/team/${id}`),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: teamKeys.admin }),
        queryClient.invalidateQueries({ queryKey: teamKeys.public }),
      ])
    },
  })
}
