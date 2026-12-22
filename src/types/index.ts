export type Role = 'USER' | 'PROFESSIONAL' | 'MODERATOR' | 'SUPERVISOR' | 'ADMIN' | 'SUPER_ADMIN'

export type Language = 'Kinyarwanda' | 'English' | 'French'
export type CommunicationPreference = 'Secure chat' | 'Audio' | 'Video'

export interface ApiMeta {
  page?: number
  pageSize?: number
  total?: number
  totalPages?: number
  [key: string]: unknown
}

export interface ApiEnvelope<T> {
  success: boolean
  data: T
  message: string
  code?: string
  errors?: unknown[]
  meta?: ApiMeta
}

export interface Consent {
  accepted: boolean
  acceptedAt: string | null
  version: string
}

export interface OnboardingStatus {
  welcomeSeen?: boolean
  consentSeen?: boolean
  preferencesComplete?: boolean
  assessmentComplete?: boolean
  resultsSeen?: boolean
  step?: number
  profileComplete?: boolean
  availabilityComplete?: boolean
  submitted?: boolean
}

export interface NotificationSettings {
  appointmentReminders: boolean
  messages: boolean
  followUps: boolean
  system: boolean
}

export interface PrivacySettings {
  reduceMotion: boolean
  simpleView: boolean
  allowAnalytics: boolean
  largeText?: boolean
  highContrast?: boolean
  dyslexiaFriendly?: boolean
  autoReadAloud?: boolean
  enableReadAloud?: boolean
}

export interface User {
  id: string
  email: string
  displayName: string
  role: Role
  language: Language
  preferredSupportLanguage: Language
  ageRange?: string
  city?: string
  communicationPreference?: CommunicationPreference
  consent: Consent
  onboarding: OnboardingStatus
  notificationSettings: NotificationSettings
  privacySettings: PrivacySettings
  professionalId?: string
}

export type AppointmentStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled' | 'no-show'
export type SessionType = 'Secure chat' | 'Audio call' | 'Video call' | 'In-person'

export interface AvailabilitySlot {
  day: string
  start: string
  end: string
  enabled: boolean
}

export interface Qualification {
  title: string
  institution: string
  year?: number
  type?: string
}

export interface VerificationInfo {
  status: string
  reviewedBy?: string | null
  reviewedAt?: string | null
  reviewNote?: string
  documents?: string[]
}

export interface ProfessionalDocument {
  _id: string
  label: string
  status: 'pending' | 'verified' | 'rejected'
  fileName?: string
  uploadedAt?: string
}

export interface ProfessionalReview {
  author: string
  rating: number
  body: string
  createdAt: string
  anonymous?: boolean
}

export interface ConsultationModes {
  video: boolean
  audio: boolean
  chat: boolean
  inPerson: boolean
}

export interface Professional {
  id: string
  userId?: string
  name: string
  type?: 'psychology' | 'business'
  category?: string
  center?: string
  contact?: string
  location?: string
  providerType: string
  title?: string
  about?: string
  city?: string
  languages: Language[]
  specializations: string[]
  supportAreas: string[]
  experienceYears?: number
  experience?: string
  qualifications: Qualification[]
  sessionTypes: SessionType[]
  pricePerSession?: number
  currency?: string
  availability: AvailabilitySlot[]
  availabilityLabel?: string
  consultationModes?: ConsultationModes
  documents?: ProfessionalDocument[]
  verification: VerificationInfo
  rating: number
  reviewCount: number
  reviews?: ProfessionalReview[]
  isDemo: boolean
  featured?: boolean
}

export interface MatchRecommendation {
  id: string
  name: string
  providerType: string
  city?: string
  languages: Language[]
  specializations: string[]
  experienceYears?: number
  rating: number
  pricePerSession?: number
  currency?: string
  sessionTypes: SessionType[]
  availabilityLabel?: string
  isDemo: boolean
  matchReason: string
  matchScore: number
}

export interface Appointment {
  _id: string
  user: string
  professional: string
  payment?: string
  professionalName: string
  providerType?: string
  date: string
  endDate?: string
  durationMin: number
  type: SessionType
  availableSessionTypes?: SessionType[]
  status: AppointmentStatus
  paid?: boolean
  notes?: string
  joinToken?: string
  cancelledBy?: 'user' | 'professional'
  createdAt?: string
}

export interface MarketplaceBook {
  _id: string
  category: 'business' | 'psychology'
  title: string
  author: string
  description: string
  coverUrl: string
  price: number
  fileUrl?: string
  samplePages: string[]
  featured: boolean
}

export interface MarketplaceSeminar {
  _id: string
  title: string
  topic: string
  category: 'business' | 'psychology'
  date: string
  time: string
  speaker: string
  price: number
  capacity: number
  seatsAvailable: number
  joinUrl?: string
}

export interface MarketplacePayment {
  _id: string
  serviceType: 'professional' | 'book' | 'seminar'
  serviceId: string
  amount: number
  method: 'momo' | 'card'
  status: 'pending' | 'paid' | 'failed'
  createdAt: string
}

export interface MarketplaceBooking {
  _id: string
  status: 'confirmed' | 'cancelled'
  createdAt: string
  seminar?: MarketplaceSeminar | null
  professional?: { name: string; providerType: string } | null
  payment?: { amount: number; status: string } | null
}

export interface ConversationSummary {
  id: string
  participantName: string
  lastMessagePreview?: string
  lastMessageAt: string
  unreadCount: number
  status?: string
  professionalId?: string
}

export interface Message {
  _id: string
  conversation: string
  sender: string
  senderRole: Role
  body: string
  kind: 'text' | 'emoji' | 'audio' | 'attachment' | 'system'
  attachment?: { name: string; mimeType: string; dataUrl?: string; size: number }
  status?: string
  createdAt?: string
}

export interface CallNote {
  id: string
  appointmentId: string
  body: string
  date: string
  type: 'Audio call' | 'Video call'
  participantName: string
  createdAt: string
  updatedAt: string
}

export interface Resource {
  id: string
  title: string
  slug: string
  summary?: string
  body?: string
  category: string
  language?: string
  readingTimeMin?: number
  author?: string
  reviewStatus?: string
  published?: boolean
  publishedAt?: string
  featuredImage?: string
  tags?: string[]
  createdAt?: string
}

export interface ResourceDetail extends Resource {
  body?: string
  itent?: never
}

export interface TeamMember {
  id: string
  name: string
  title: string
  bio: string
  imageUrl: string
  order: number
  published: boolean
  createdAt?: string
  updatedAt?: string
}

export type TeamMemberInput = Pick<TeamMember, 'name' | 'title' | 'bio' | 'imageUrl' | 'order' | 'published'>

export interface MediaAsset {
  id: string
  publicId: string
  secureUrl: string
  originalName: string
  format: string
  width: number
  height: number
  bytes: number
  createdAt: string
}

export interface AppNotification {
  id: string
  type: 'appointment' | 'message' | 'follow-up' | 'professional' | 'system'
  title: string
  body: string
  link?: string
  read: boolean
  createdAt: string
}

export interface FollowUp {
  id: string
  professionalName: string
  dueAt: string
  status: 'pending' | 'upcoming' | 'completed' | 'overdue'
  kind?: string
  notes?: string
}

export type MoodLevel = 'very-difficult' | 'difficult' | 'okay' | 'good' | 'very-good'

export interface CheckIn {
  _id: string
  user: string
  mood: MoodLevel
  factors: string[]
  note?: string
  createdAt: string
}

export interface WellbeingTrend {
  trend: { date: string; mood: MoodLevel }[]
  topFactors: { label: string; count: number }[]
  totalCheckIns: number
}

export interface ClientSummary {
  id: string
  displayName: string
  city: string
  language: string
  lastInteraction: string | null
  appointmentCount: number
  lastSession: string | null
}

export interface ProfessionalDashboard {
  stats: {
    todayAppointments: number
    pendingRequests: number
    unreadMessages: number
    upcomingCount: number
    sessionsThisWeek: number
    responseRate: number
    completedSessions: number
    pendingFollowUps: number
    profileCompleteness: number
  }
  upcomingSessions: Appointment[]
}

export interface AdminUserRow {
  id: string
  displayName: string
  email: string
  role: Role
  city?: string
  active: boolean
  createdAt: string
  lastLoginAt?: string
}

export interface AdminProfessionalRow {
  id: string
  userId?: string
  name: string
  providerType: string
  city?: string
  languages: string[]
  specializations: string[]
  verification: VerificationInfo
  documents?: string[]
  isDemo?: boolean
  createdAt: string
}

export interface SafeguardingCase {
  id: string
  caseId: string
  riskLevel: 'low' | 'medium' | 'high' | 'urgent'
  status: 'New' | 'Under Review' | 'Escalated' | 'Resolved'
  createdAt: string
  assignedReviewer: string
}

export interface AdminDashboard {
  stats: {
    totalUsers: number
    activeUsers: number
    verifiedProfessionals: number
    pendingProfessionals: number
    appointmentsTotal: number
    sessionsCompleted: number
    safeguardingOpen: number
    resourcesPublished: number
  }
  series: {
    userGrowth: { month: string; count: number }[]
    sessions: { month: string; count: number }[]
  }
  charts: {
    supportCategories: { label: string; value: number }[]
    providerActivity: { label: string; value: number }[]
    appointmentCompletion: { label: string; value: number }[]
  }
}

export interface EmergencyContacts {
  primary: { label: string; phone: string }
  medical: { label: string; phone: string }
  note?: string
}

export interface Paged<T> {
  items: T
  page: number
  pageSize: number
  total: number
}

export function isRoleAllowed(role: Role, allowed: Role[]): boolean {
  return allowed.includes(role)
}
