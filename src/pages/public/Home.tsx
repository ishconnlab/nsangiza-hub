import { Link } from 'react-router-dom'
import { ArrowRight, Brain, BriefcaseBusiness, CalendarDays, Check, ShieldCheck, Video } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { ProviderCard } from '../../components/ProviderCard'
import { ResourceCard } from '../../components/ResourceCard'
import { Skeleton } from '../../components/ui/skeleton'
import { useProfessionals } from '../../services/professionals'
import { useFeaturedResources } from '../../services/resources'

export default function Home() {
  const { data: featured, isLoading: loadingResources } = useFeaturedResources()
  const { data: mentalHealthProfessionals, isLoading: loadingMentalHealth } = useProfessionals({ type: 'psychology', pageSize: 3 })
  const { data: businessProfessionals, isLoading: loadingBusiness } = useProfessionals({ type: 'business', pageSize: 3 })

  return (
    <div className="overflow-x-clip">
      <section className="border-b border-slate-200 bg-hub-background">
        <div className="container-hub grid min-h-[540px] items-center gap-10 py-14 lg:grid-cols-[1.12fr_0.88fr] lg:py-20">
          <div className="max-w-3xl">
            <Badge className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              Rwanda-focused. Private. Professional.
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.04] tracking-tight text-hub-text sm:text-5xl lg:text-6xl">
              Support for your mind.
              <span className="block text-hub-primary">Guidance for your future.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-hub-muted">
              Nsangiza Hub brings psychological support and business counselling together
              in one safe, accessible platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/psychological-support">
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  <Brain className="h-4 w-4" />
                  Find mental-health support
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/business-counselling">
                <Button size="lg" variant="outline" className="w-full gap-2 sm:w-auto">
                  <BriefcaseBusiness className="h-4 w-4" />
                  Find a business advisor
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-hub-muted">
              <Check className="h-4 w-4 text-hub-primary" />
              Choose secure chat, audio, video or an in-person consultation.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-1">
            <Card className="border-hub-primary/20 shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-hub-primary">Psychological support</p>
                    <h2 className="mt-2 text-2xl font-bold text-hub-text">Feel heard. Find a next step.</h2>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-hub-primary-light">
                    <Brain className="h-6 w-6 text-hub-primary" />
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-hub-muted">
                  Connect with qualified counsellors and psychologists for stress, anxiety,
                  grief, relationships, wellbeing and life transitions.
                </p>
                <Link to="/psychological-support" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-hub-primary">
                  Explore psychological support <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
            <Card className="border-slate-200 shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-hub-primary">Business counselling</p>
                    <h2 className="mt-2 text-2xl font-bold text-hub-text">Build with practical guidance.</h2>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-hub-accent">
                    <BriefcaseBusiness className="h-6 w-6 text-hub-primary" />
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-hub-muted">
                  Work with experienced advisors on marketing, start-ups, growth,
                  operations and business management.
                </p>
                <Link to="/business-counselling" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-hub-primary">
                  Explore business counselling <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="container-hub grid divide-y divide-slate-200 py-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            ['Verified profiles', 'Review qualifications and professional details before booking.'],
            ['Private consultations', 'Keep appointments, messages and call notes within the platform.'],
            ['Clear session formats', 'Choose chat, audio, video or in-person support.'],
          ].map(([title, body]) => (
            <div key={title} className="px-2 py-5 sm:px-6 first:sm:pl-0 last:sm:pr-0">
              <h2 className="font-bold text-hub-text">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-hub-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-hub py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-hub-primary">How Nsangiza works</p>
          <h2 className="mt-3 text-3xl font-extrabold text-hub-text sm:text-4xl">A clear path from need to support</h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['1', 'Choose a service', 'Browse mental-health professionals or business advisors by need and location.'],
            ['2', 'View and book', 'Check qualifications, availability, consultation format and session price.'],
            ['3', 'Meet securely', 'Request an appointment and continue through private messages and secure calls.'],
          ].map(([number, title, body]) => (
            <Card key={number}>
              <CardContent className="p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-hub-primary-light text-sm font-black text-hub-primary">
                  {number}
                </span>
                <h3 className="mt-4 text-lg font-bold text-hub-text">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-hub-muted">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-14">
        <div className="container-hub">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-hub-primary">Verified professionals</p>
            <h2 className="mt-1 text-3xl font-bold text-hub-text">Psychological support</h2>
          </div>
          <Link to="/psychological-support" className="text-sm font-semibold text-hub-primary hover:underline">
            View all →
          </Link>
        </div>
        {loadingMentalHealth ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-56" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(mentalHealthProfessionals?.data ?? []).map((professional) => (
              <ProviderCard key={professional.id} provider={professional} />
            ))}
          </div>
        )}
        </div>
      </section>

      <section className="container-hub py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-hub-primary">Verified advisors</p>
            <h2 className="mt-1 text-3xl font-bold text-hub-text">Business counselling</h2>
          </div>
          <Link to="/business-counselling" className="text-sm font-semibold text-hub-primary hover:underline">
            View all →
          </Link>
        </div>
        {loadingBusiness ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-56" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(businessProfessionals?.data ?? []).map((professional) => (
              <ProviderCard key={professional.id} provider={professional} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-slate-200 bg-hub-primary-light/40 py-14">
        <div className="container-hub">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-hub-primary">Learning resources</p>
            <h2 className="mt-1 text-3xl font-bold text-hub-text">Psychological and business learning</h2>
          </div>
          <Link to="/resources" className="text-sm font-semibold text-hub-primary hover:underline">
            Browse resources
          </Link>
        </div>
        {loadingResources ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-44" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(featured?.data.resources ?? []).map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        )}
        </div>
      </section>

      <section className="container-hub py-12">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardContent className="p-6">
              <CalendarDays className="h-6 w-6 text-hub-primary" />
              <h2 className="mt-4 text-2xl font-bold text-hub-text">Seminars and collective classes</h2>
              <p className="mt-2 max-w-2xl text-sm text-hub-muted">
                Join mental-health education and business-development seminars led by
                relevant professionals.
              </p>
              <Link to="/register" className="mt-5 inline-flex">
                <Button variant="outline" className="gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Explore seminars
                </Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Video className="h-6 w-6 text-hub-primary" />
              <h2 className="mt-4 text-xl font-bold text-hub-text">Meet in a secure format</h2>
              <p className="mt-2 text-sm text-hub-muted">
                Book secure chat, audio or video sessions and keep your consultation history together.
              </p>
              <Link to="/professionals" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-hub-primary">
                Find a professional <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
