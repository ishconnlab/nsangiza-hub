import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { get, post } from '../lib/api'
import type { MarketplaceBook, MarketplaceBooking, MarketplacePayment, MarketplaceSeminar } from '../types'

export const marketplaceKeys = {
  books: ['marketplace', 'books'] as const,
  seminars: (category?: string) => ['marketplace', 'seminars', category] as const,
  payments: ['marketplace', 'payments'] as const,
  bookings: ['marketplace', 'bookings'] as const,
}

export function useMarketplaceBooks() {
  return useQuery({
    queryKey: marketplaceKeys.books,
    queryFn: () => get<{ books: MarketplaceBook[] }>('/marketplace/books'),
    staleTime: 60_000,
  })
}

export function useMarketplaceSeminars(category?: 'business' | 'psychology') {
  return useQuery({
    queryKey: marketplaceKeys.seminars(category),
    queryFn: () => get<{ seminars: MarketplaceSeminar[] }>('/marketplace/seminars', { category }),
    staleTime: 60_000,
  })
}

export function useMarketplacePayments() {
  return useQuery({
    queryKey: marketplaceKeys.payments,
    queryFn: () => get<{ payments: MarketplacePayment[] }>('/marketplace/payments'),
  })
}

export function useMarketplaceBookings() {
  return useQuery({
    queryKey: marketplaceKeys.bookings,
    queryFn: () => get<{ bookings: MarketplaceBooking[] }>('/marketplace/bookings'),
  })
}

export function useStartMarketplacePayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { serviceType: 'professional' | 'book' | 'seminar'; serviceId: string; method: 'momo' | 'card' }) =>
      post<{ payment: MarketplacePayment }>('/marketplace/payments', body),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: marketplaceKeys.payments })
    },
  })
}

export function useCreateSeminar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: {
      title: string
      topic: string
      category: 'business' | 'psychology'
      date: string
      time: string
      speaker: string
      price: number
      capacity: number
      joinUrl?: string
    }) => post<{ seminar: MarketplaceSeminar }>('/marketplace/admin/seminars', body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['marketplace', 'seminars'] })
    },
  })
}

export function useRegisterForSeminar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ seminarId, paymentId }: { seminarId: string; paymentId: string }) =>
      post<{ booking: MarketplaceBooking; joinUrl: string }>(`/marketplace/seminars/${seminarId}/register`, { paymentId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: marketplaceKeys.bookings })
      void queryClient.invalidateQueries({ queryKey: ['marketplace', 'seminars'] })
    },
  })
}

export function useGetBookAccess() {
  return useMutation({
    mutationFn: (bookId: string) => get<{ fileUrl: string }>(`/marketplace/books/${bookId}/access`),
  })
}
