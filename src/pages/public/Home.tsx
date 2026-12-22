import { Link } from 'react-router-dom'
import { ArrowRight, Brain, BriefcaseBusiness, CalendarDays, LockKeyhole, ShieldCheck } from 'lucide-react'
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
  const { data: professionals, isLoading: loadingProfessionals } = useProfessionals({ pageSize: 6 })

  return (
    <div className="overflow-x-clip">
      <section className="border-b border-slate-200 bg-hub-background">
        <div className="container-hub grid min-h-[520px] items-center gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div className="max-w-3xl">
            <Badge className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified professionals and private consultations
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-hub-text sm:text-5xl lg:text-6xl">
              Nsangiza Hub - <span className="text-hub-primary">Your Safe Space to Talk, Grow &amp; Thrive</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-hub-muted">
              Mental wellbeing. Professional guidance. Business growth.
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
          </div>

          <div className="grid gap-4">
            <Card className="border-hub-primary/20 shadow-soft">
              <CardContent className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-hub-primary-light">
                  <Brain className="h-5 w-5 text-hub-primary" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-hub-text">Psychological Support &amp; Mental Health</h2>
                <p className="mt-2 text-sm leading-relaxed text-hub-muted">
                  Counselling, psychological wellbeing, psycholiteracy, private check-ins and
                  professional follow-up support.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200 shadow-soft">
              <CardContent className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-hub-accent">
                  <BriefcaseBusiness className="h-5 w-5 text-hub-primary" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-hub-text">Business Counselling &amp; Development</h2>
                <p className="mt-2 text-sm leading-relaxed text-hub-muted">
                  Guidance for marketing, start-ups, business growth, operations and management.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="container-hub py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['Choose by need', 'Find a verified professional based on service, speciality, location and availability.'],
            ['Arrange private support', 'Request a secure chat, audio, video or in-person consultation.'],
            ['Continue with confidence', 'Use educational resources, seminar registration and follow-up care.'],
          ].map(([title, body], index) => (
            <Card key={title}>
              <CardContent className="p-5">
                <span className="text-sm font-bold text-hub-primary">0{index + 1}</span>
                <h2 className="mt-3 font-bold text-hub-text">{title}</h2>
                <p className="mt-2 text-sm text-hub-muted">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container-hub py-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-hub-primary">Verified professionals</p>
            <h2 className="mt-1 text-3xl font-bold text-hub-text">Explore support and advisory services</h2>
          </div>
          <Link to="/professionals" className="text-sm font-semibold text-hub-primary hover:underline">
            View all
          </Link>
        </div>
        {loadingProfessionals ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-56" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(professionals?.data ?? []).map((professional) => (
              <ProviderCard key={professional.id} provider={professional} />
            ))}
          </div>
        )}
      </section>

      <section className="container-hub py-10">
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
      </section>

      <section className="container-hub py-12">
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <CalendarDays className="h-6 w-6 text-hub-primary" />
              <h2 className="mt-4 text-2xl font-bold text-hub-text">Seminars and collective learning</h2>
              <p className="mt-2 max-w-2xl text-sm text-hub-muted">
                Join mental-health education and business-development seminars led by
                relevant professionals.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <LockKeyhole className="h-6 w-6 text-hub-primary" />
              <h2 className="mt-4 text-xl font-bold text-hub-text">Private by design</h2>
              <p className="mt-2 text-sm text-hub-muted">
                Consultation records and private professional information remain restricted.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
