import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { BookOpen, CalendarDays, MapPin } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { EmptyState, Loading, PageHeader } from '../../components/PageHeader'
import { ApiError } from '../../lib/api'
import { formatDate, formatPrice } from '../../lib/format'
import { coverPhoto, providerPhoto, resourcePhoto } from '../../lib/images'
import { useGetBookAccess, useMarketplaceBooks, useMarketplaceBookings, useMarketplacePayments, useMarketplaceSeminars, useRegisterForSeminar, useStartMarketplacePayment } from '../../services/marketplace'
import { useProfessionals } from '../../services/professionals'
import { useResources } from '../../services/resources'
import type { MarketplaceBook, MarketplaceSeminar, Professional } from '../../types'

const PAYMENT_FIRST = 'Please pay first to continue / Nyamuneka wishyure mbere yo gukomeza.'

function useSection() {
  const { pathname } = useLocation()
  if (pathname.endsWith('/psycholiteracy')) return 'psycholiteracy'
  if (pathname.endsWith('/business')) return 'business'
  if (pathname.endsWith('/seminars')) return 'seminars'
  if (pathname.endsWith('/books')) return 'books'
  if (pathname.endsWith('/payments')) return 'payments'
  return 'psychology'
}

function ProfessionalCards({ items, business = false }: { items: Professional[]; business?: boolean }) {
  return items.length ? (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((professional) => (
        <Card key={professional.id} className="overflow-hidden">
          <div className="flex min-h-28 items-center gap-4 bg-hub-primary-light/50 p-4">
            <img src={providerPhoto(professional.id)} alt="" className="h-16 w-16 rounded-full object-cover" />
            <div className="min-w-0">
              <p className="font-semibold text-hub-text">{professional.name}</p>
              <p className="text-sm text-hub-primary">{business ? professional.category || 'Business expert' : professional.providerType}</p>
              {professional.specializations?.length ? <p className="mt-1 text-xs text-hub-muted">{professional.specializations.slice(0, 2).join(' · ')}</p> : null}
            </div>
          </div>
          <CardContent className="space-y-3 p-4">
            <div className="min-h-24 rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-hub-muted">Center / location</p>
              <p className="mt-1 flex items-start gap-2 font-medium text-hub-text">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-hub-primary" />
                <span>{professional.center || professional.location || professional.city || 'Rwanda'}</span>
              </p>
              {professional.availabilityLabel ? <p className="mt-2 text-sm text-hub-muted">{professional.availabilityLabel}</p> : null}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-hub-text">{formatPrice(professional.pricePerSession)}</span>
              <Link to={`/professionals/${professional.id}`}>
                <Button size="sm">View profile · Book / Chat</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  ) : (
    <EmptyState title={business ? 'No business experts listed yet' : 'No psychology professionals listed yet'} description="Approved profiles will appear here when available." />
  )
}

function BookCard({ book, startPayment, pending, paid }: {
  book: MarketplaceBook
  startPayment: (book: MarketplaceBook, method: 'momo' | 'card') => void
  pending: boolean
  paid: boolean
}) {
  const access = useGetBookAccess()
  const [fileUrl, setFileUrl] = useState('')

  async function openBook() {
    try {
      const result = await access.mutateAsync(book._id)
      setFileUrl(result.data.fileUrl)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : PAYMENT_FIRST)
    }
  }

  return (
    <Card className="overflow-hidden">
      <img src={book.coverUrl || coverPhoto(book.title)} alt={`${book.title} cover`} className="h-48 w-full object-cover" />
      <CardContent className="space-y-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-hub-primary">{book.category === 'psychology' ? 'Psychology' : 'Business'}</p>
          <h2 className="mt-1 text-lg font-bold text-hub-text">{book.title}</h2>
          <p className="text-sm text-hub-muted">{book.author}</p>
        </div>
        <p className="text-sm text-hub-muted">{book.description}</p>
        {book.samplePages.map((page, index) => (
          <p key={index} className="rounded-lg bg-slate-50 p-3 text-sm text-hub-text"><span className="font-medium">Sample {index + 1}:</span> {page}</p>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="font-bold text-hub-text">{formatPrice(book.price)}</span>
          {paid ? <Button size="sm" onClick={() => void openBook()} disabled={access.isPending}>{access.isPending ? 'Checking access…' : 'Read / Download'}</Button> : (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => startPayment(book, 'momo')} disabled={pending}>Pay with MoMo</Button>
              <Button size="sm" variant="outline" onClick={() => startPayment(book, 'card')} disabled={pending}>Card</Button>
            </div>
          )}
        </div>
        {fileUrl ? <a href={fileUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-hub-primary underline">Open book / Download</a> : null}
        <p className="text-xs text-hub-muted">Reading and download unlock only after verified payment.</p>
      </CardContent>
    </Card>
  )
}

function SeminarCard({ seminar, startPayment, pending }: {
  seminar: MarketplaceSeminar
  startPayment: (seminar: MarketplaceSeminar, method: 'momo' | 'card') => void
  pending: boolean
}) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-hub-primary">{seminar.category === 'psychology' ? 'Psychology Matters' : 'Business seminar'}</p>
            <h2 className="mt-1 text-lg font-bold text-hub-text">{seminar.title}</h2>
          </div>
          <CalendarDays className="h-5 w-5 shrink-0 text-hub-primary" />
        </div>
        <p className="text-sm text-hub-muted">{seminar.topic}</p>
        <div className="space-y-1 text-sm text-hub-text">
          <p>{formatDate(seminar.date)} · {seminar.time}</p>
          <p>Speaker: {seminar.speaker}</p>
          <p>{seminar.seatsAvailable} seats available</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="font-bold text-hub-text">{formatPrice(seminar.price)} / person</span>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => startPayment(seminar, 'momo')} disabled={pending || seminar.seatsAvailable < 1}>Register · MoMo</Button>
            <Button size="sm" variant="outline" onClick={() => startPayment(seminar, 'card')} disabled={pending || seminar.seatsAvailable < 1}>Card</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Marketplace() {
  const section = useSection()
  const [businessCategory, setBusinessCategory] = useState('')
  const professionals = useProfessionals({
    type: section === 'business' ? 'business' : 'psychology',
    category: section === 'business' ? businessCategory || undefined : undefined,
    pageSize: 50,
  })
  const books = useMarketplaceBooks()
  const seminarCategory = new URLSearchParams(useLocation().search).get('category')
  const seminars = useMarketplaceSeminars(seminarCategory === 'business' || seminarCategory === 'psychology' ? seminarCategory : undefined)
  const resources = useResources({ pageSize: 20 })
  const payments = useMarketplacePayments()
  const bookings = useMarketplaceBookings()
  const startPayment = useStartMarketplacePayment()
  const registerSeminar = useRegisterForSeminar()

  const handlePayment = async (serviceType: 'book' | 'seminar', serviceId: string, method: 'momo' | 'card') => {
    try {
      const result = await startPayment.mutateAsync({ serviceType, serviceId, method })
      if (result.data.payment.status === 'paid' && serviceType === 'seminar') {
        await registerSeminar.mutateAsync({ seminarId: serviceId, paymentId: result.data.payment._id })
        toast.success('Registration confirmed. Your personal seat is reserved.')
      } else if (result.data.payment.status !== 'paid') {
        toast.error(PAYMENT_FIRST)
      }
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : PAYMENT_FIRST)
    }
  }

  if (section === 'psychology' || section === 'business') {
    const isBusiness = section === 'business'
    const items = professionals.data?.data ?? []
    return (
      <div>
        <PageHeader
          title={isBusiness ? 'Business · Person to Person' : 'Psychology professionals'}
          description={isBusiness ? 'Choose a business expert by category. Pay before chat or a call is unlocked.' : 'Browse verified psychology professionals, their practice centers, availability and session fees.'}
        />
        {isBusiness ? (
          <div className="mb-5 flex flex-wrap gap-2" aria-label="Business expert category">
            {['', 'Marketing', 'Start-up', 'Counselling'].map((category) => (
              <Button key={category || 'all'} size="sm" variant={businessCategory === category ? 'default' : 'outline'} onClick={() => setBusinessCategory(category)}>
                {category || 'All categories'}
              </Button>
            ))}
          </div>
        ) : null}
        {professionals.isLoading ? <Loading /> : professionals.isError ? <EmptyState title="Could not load professionals" description="Please try again shortly." /> : (
          <ProfessionalCards items={items} business={isBusiness} />
        )}
      </div>
    )
  }

  if (section === 'psycholiteracy') {
    const learning = resources.data?.data ?? []
    return (
      <div>
        <PageHeader title="Psycholiteracy" description="Ubumenyi bw'ibanze bujyanye na Psychology" />
        <Card className="mb-5 border-hub-primary/20 bg-hub-primary-light/30">
          <CardContent className="flex items-start gap-3 p-5">
            <BookOpen className="mt-1 h-5 w-5 shrink-0 text-hub-primary" />
            <div><h2 className="font-semibold text-hub-text">Learn the basics of psychology</h2><p className="mt-1 text-sm text-hub-muted">Simple learning resources about wellbeing, emotions, stress and relationships.</p></div>
          </CardContent>
        </Card>
        {learning.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {learning.map((resource) => (
              <Link key={resource.id} to={`/resources/${resource.slug}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-0.5">
                <img src={resourcePhoto(resource)} alt="" className="h-36 w-full object-cover" />
                <div className="p-4"><h2 className="font-semibold text-hub-text">{resource.title}</h2><p className="mt-1 text-sm text-hub-muted">{resource.summary}</p></div>
              </Link>
            ))}
          </div>
        ) : resources.isLoading ? <Loading /> : <EmptyState title="Learning content is being prepared" description="Browse our public wellbeing resources in the meantime." action={<Link to="/resources"><Button variant="outline">Browse resources</Button></Link>} />}
        <div className="mt-6"><Link to="/app/books"><Button>Explore PsychoBook · 4,000 RWF</Button></Link></div>
      </div>
    )
  }

  if (section === 'books') {
    const items = books.data?.data.books ?? []
    return (
      <div>
        <PageHeader title="Books" description="Business and psychology books. Preview the sample pages; full reading and download require verified payment." />
        {books.isLoading ? <Loading /> : books.isError ? <EmptyState title="Could not load books" /> : items.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((book) => <BookCard
              key={book._id}
              book={book}
              pending={startPayment.isPending}
              paid={payments.data?.data.payments.some((payment) => payment.serviceType === 'book' && payment.serviceId === book._id && payment.status === 'paid') ?? false}
              startPayment={(item, method) => void handlePayment('book', item._id, method)}
            />)}
          </div>
        ) : <EmptyState title="No books available yet" />}
      </div>
    )
  }

  if (section === 'seminars') {
    const items = seminars.data?.data.seminars ?? []
    return (
      <div>
        <PageHeader title="Seminars · Collective classes" description="Weekly group sessions. Each attendee pays individually; confirmation and the join link follow verified payment." />
        <div className="mb-5 flex flex-wrap gap-2">
        <Link to="/app/seminars"><Button size="sm">All seminars</Button></Link>
        <Link to="/app/seminars?category=psychology"><Button size="sm" variant="outline">Psychology Matters</Button></Link>
        <Link to="/app/seminars?category=business"><Button size="sm" variant="outline">Business seminars</Button></Link>
        </div>
        {seminars.isLoading ? <Loading /> : seminars.isError ? <EmptyState title="Could not load seminars" /> : items.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((seminar) => <SeminarCard key={seminar._id} seminar={seminar} pending={startPayment.isPending || registerSeminar.isPending} startPayment={(item, method) => void handlePayment('seminar', item._id, method)} />)}
          </div>
        ) : <EmptyState title="No upcoming seminars yet" description="New weekly classes will appear here when scheduled." />}
      </div>
    )
  }

  const myPayments = payments.data?.data.payments ?? []
  const myBookings = bookings.data?.data.bookings ?? []
  return (
    <div>
      <PageHeader title="My payments / bookings" description="Your payment status, professional sessions and seminar registrations." />
      <section className="mb-6">
        <h2 className="mb-3 text-lg font-semibold text-hub-text">Payments</h2>
        {payments.isLoading ? <Loading /> : payments.isError ? <EmptyState title="Could not load payments" /> : myPayments.length ? (
          <div className="space-y-3">{myPayments.map((payment) => (
            <Card key={payment._id}><CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div><p className="font-medium capitalize text-hub-text">{payment.serviceType} · {payment.method === 'momo' ? 'MoMo' : 'Card'}</p><p className="text-sm text-hub-muted">{formatDate(payment.createdAt)}</p></div>
              <div className="text-right"><p className="font-semibold text-hub-text">{formatPrice(payment.amount)}</p><p className={`text-sm capitalize ${payment.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>{payment.status}</p></div>
            </CardContent></Card>
          ))}</div>
        ) : <EmptyState title="No payments yet" />}
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-hub-text">Bookings</h2>
        {bookings.isLoading ? <Loading /> : bookings.isError ? <EmptyState title="Could not load bookings" /> : myBookings.length ? (
          <div className="space-y-3">{myBookings.map((booking) => (
            <Card key={booking._id}><CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div><p className="font-medium text-hub-text">{booking.seminar?.title ?? booking.professional?.name ?? 'Service booking'}</p><p className="text-sm text-hub-muted">{booking.seminar ? `${formatDate(booking.seminar.date)} · ${booking.seminar.time}` : booking.professional?.providerType}</p></div>
              <div className="flex items-center gap-3">
                {booking.seminar?.joinUrl && booking.payment?.status === 'paid' ? <a href={booking.seminar.joinUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-hub-primary underline">Join seminar</a> : null}
                <span className="capitalize text-sm text-hub-success">{booking.status}</span>
              </div>
            </CardContent></Card>
          ))}</div>
        ) : <EmptyState title="No additional bookings yet" description="Your professional appointments appear in Appointments." />}
      </section>
    </div>
  )
}
