import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Video,
} from 'lucide-react'
import { ProviderCard } from '../../components/ProviderCard'
import { ResourceCard } from '../../components/ResourceCard'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Skeleton } from '../../components/ui/skeleton'
import { useProfessionals } from '../../services/professionals'
import { useFeaturedResources } from '../../services/resources'

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className ?? ''}`}
      data-revealed={visible}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  )
}

const principles = [
  {
    icon: ShieldCheck,
    title: 'Professionals reviewed',
    description: 'Professional profiles are reviewed before they appear in the directory.',
  },
  {
    icon: LockKeyhole,
    title: 'Private by default',
    description: 'Your appointments and conversations belong in a private, secure space.',
  },
  {
    icon: UsersRound,
    title: 'Your pace, your choice',
    description: 'Choose the service and consultation format that feels right for you.',
  },
]

const steps = [
  ['01', 'Choose a service', 'Explore psychological support or business counselling.'],
  ['02', 'Find the right professional', 'Compare profiles, focus areas, formats and availability.'],
  ['03', 'Plan your next step', 'Request an appointment and meet in a format that works for you.'],
]

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">{eyebrow}</p>
      <h2 className="mt-3 font-landing text-3xl font-medium leading-tight tracking-tight text-hub-text sm:text-4xl">{title}</h2>
      {body ? <p className="mt-4 text-base leading-relaxed text-hub-muted">{body}</p> : null}
    </div>
  )
}

export default function Home() {
  const { data: featured, isLoading: loadingResources } = useFeaturedResources()
  const {
    data: mentalHealthProfessionals,
    isLoading: loadingMentalHealth,
    isError: mentalHealthError,
  } = useProfessionals({ type: 'psychology', pageSize: 3 })
  const {
    data: businessProfessionals,
    isLoading: loadingBusiness,
    isError: businessError,
  } = useProfessionals({ type: 'business', pageSize: 3 })
  const resources = featured?.data.resources ?? []
  const mentalHealthProviders = mentalHealthProfessionals?.data ?? []
  const businessAdvisors = businessProfessionals?.data ?? []

  return (
    <div className="landing-page overflow-x-clip">
      <section id="home" className="relative isolate scroll-mt-20 overflow-hidden bg-[#edf7ed]">
        <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full border-[36px] border-white/50" />
        <div className="container-hub relative grid min-h-[590px] items-center gap-10 py-12 sm:py-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-4 lg:py-20">
          <Reveal className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-hub-primary/15 bg-white/75 px-4 py-2 text-xs font-bold text-hub-primary shadow-sm">
              <Sparkles className="h-4 w-4" />
              Support and guidance, made for Rwanda
            </div>
            <h1 className="mt-6 font-landing text-[2.65rem] font-light leading-[1.08] tracking-[-0.035em] text-hub-text sm:text-6xl lg:text-[4.25rem]">
              Care for your
              <span className="block text-hub-primary">wellbeing.</span>
              <span className="block">Guidance for</span>
              <span className="block text-hub-primary">what comes next.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-hub-muted sm:text-lg">
              Find confidential psychological support or practical business counselling in one welcoming place.
              Choose a professional and take the next step at your own pace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/psychological-support">
                <Button size="lg" className="w-full gap-2 rounded-full px-6 shadow-lg shadow-hub-primary/15 sm:w-auto">
                  Find support <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/business-counselling">
                <Button size="lg" variant="outline" className="w-full gap-2 rounded-full border-hub-primary/30 bg-white/80 px-6 sm:w-auto">
                  <BriefcaseBusiness className="h-4 w-4" />
                  Business counselling
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-hub-muted">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-hub-primary" />Private by default</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-hub-primary" />Online or in person</span>
            </div>
          </Reveal>

          <div className="anim-pop relative mx-auto w-full max-w-[600px] lg:ml-auto">
            <div className="absolute -inset-3 rounded-[48%_0_0_48%] border-[10px] border-hub-primary/80 sm:-inset-5 sm:border-[14px]" />
            <div className="relative aspect-[1/0.88] overflow-hidden rounded-[48%_0_0_48%] bg-hub-primary/10">
              <img
                src="/images/resources/counselling.jpg"
                alt="A quiet moment during a counselling conversation"
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hub-text/35 via-transparent to-transparent" />
              <div className="hero-float absolute bottom-5 left-5 right-5 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur sm:bottom-8 sm:left-8 sm:right-8 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-hub-primary-light text-hub-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-hub-text">A trusted place to begin</p>
                    <p className="mt-0.5 text-sm text-hub-muted">Explore reviewed professional profiles</p>
                  </div>
                  <ArrowRight className="ml-auto h-5 w-5 text-hub-primary" />
                </div>
              </div>
            </div>
            <span className="absolute -right-2 top-8 hidden h-20 w-20 rounded-full bg-hub-accent sm:block" />
          </div>
        </div>
      </section>

      <section id="about" className="container-hub scroll-mt-24 py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <div className="absolute -left-4 -top-4 h-28 w-28 rounded-tl-[2.5rem] border-l-2 border-t-2 border-hub-primary/40" />
            <img
              src="/images/cover-breath.jpg"
              alt="A person taking a quiet moment to pause and breathe"
              loading="lazy"
              className="relative aspect-[1.22] w-full rounded-[2rem] object-cover shadow-xl shadow-hub-text/10"
            />
            <div className="absolute -bottom-5 right-4 flex max-w-[270px] items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:right-8">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-hub-primary-light text-hub-primary">
                <Brain className="h-5 w-5" />
              </span>
              <p className="text-sm font-semibold leading-snug text-hub-text">A little support can make room for a new way forward.</p>
            </div>
          </Reveal>
          <Reveal className="lg:py-8" delay={0.08}>
            <SectionHeading
              eyebrow="About Nsangiza Hub"
              title="A healthier next step starts with being heard."
              body="Getting support or growing a business can feel like a big journey. Nsangiza Hub brings trusted professionals and useful learning together, so you can find a next step that feels right for you."
            />
            <div className="mt-7 space-y-4">
              {[
                ['Psychological support', 'Confidential guidance for emotional wellbeing, relationships and life changes.'],
                ['Business counselling', 'Practical advice for planning, developing and strengthening your business.'],
              ].map(([title, description]) => (
                <div key={title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-hub-primary-light text-hub-primary">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <h3 className="font-landing font-medium text-hub-text">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-hub-muted">{description}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/how-it-works" className="mt-8 inline-flex items-center gap-2 font-bold text-hub-primary hover:gap-3">
              See how it works <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section id="services" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="container-hub">
          <Reveal className="mx-auto text-center">
            <div className="mx-auto max-w-2xl text-center">
              <SectionHeading
                eyebrow="Our services"
                title="The right kind of support for your next step."
                body="Two focused services, with real professionals ready to help you move forward."
              />
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <Reveal>
              <Card className="group h-full overflow-hidden rounded-[1.75rem] border-hub-primary/15 bg-[#f4faf5] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                <CardContent className="flex h-full flex-col p-7 sm:p-9">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-hub-primary shadow-sm">
                    <Brain className="h-7 w-7" />
                  </span>
                  <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-hub-primary">Psychological support</p>
                  <h3 className="mt-2 max-w-md font-landing text-2xl font-medium text-hub-text sm:text-3xl">Feel heard. Find a way forward.</h3>
                  <p className="mt-4 max-w-xl flex-1 leading-relaxed text-hub-muted">
                    Connect with psychologists and counsellors for support with stress, anxiety, grief, relationships, wellbeing and life transitions.
                  </p>
                  <Link to="/psychological-support" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-hub-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-hub-primary-dark">
                    Explore mental-health support <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </Reveal>
            <Reveal delay={0.1}>
              <Card className="group h-full overflow-hidden rounded-[1.75rem] border-[#d6e4c1] bg-[#f8f9f0] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                <CardContent className="flex h-full flex-col p-7 sm:p-9">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-hub-primary shadow-sm">
                    <BriefcaseBusiness className="h-7 w-7" />
                  </span>
                  <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-hub-primary">Business counselling</p>
                  <h3 className="mt-2 max-w-md font-landing text-2xl font-medium text-hub-text sm:text-3xl">Build with practical guidance.</h3>
                  <p className="mt-4 max-w-xl flex-1 leading-relaxed text-hub-muted">
                    Work with experienced advisors on business planning, marketing, start-ups, operations, finance and sustainable growth.
                  </p>
                  <Link to="/business-counselling" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-hub-primary/30 bg-white px-5 py-3 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary hover:text-white">
                    Meet a business advisor <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-hub-primary py-16 text-white sm:py-20">
        <div className="container-hub grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">A thoughtful way forward</p>
            <h2 className="mt-3 font-landing text-3xl font-medium leading-tight sm:text-4xl">Support should meet you where you are.</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-white/80">
              You decide where to begin and what to share. We make it easier to find professional guidance without pressure or judgement.
            </p>
            <Link to="/safety" className="mt-6 inline-flex items-center gap-2 font-bold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
              Read about safety and privacy <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }, index) => (
              <Reveal key={title} delay={index * 0.08}>
                <div className="h-full rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-landing font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionHeading
            eyebrow="How it works"
            title="A clear path from finding support to taking action."
            body="Start with what matters to you. There is no single right way to begin."
          />
        </Reveal>
        <div className="relative mt-10 grid gap-4 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-7 hidden border-t border-dashed border-hub-primary/30 md:block" />
          {steps.map(([number, title, description], index) => (
            <Reveal key={number} delay={index * 0.08}>
              <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-hub-primary text-sm font-extrabold text-white shadow-md">
                  {number}
                </span>
                <h3 className="mt-5 font-landing text-lg font-medium text-hub-text">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-hub-muted">{description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="professionals" className="scroll-mt-20 bg-[#f5f8f4] py-16 sm:py-20">
        <div className="container-hub">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Find the right person" title="Psychological support" />
            <Link to="/psychological-support" className="inline-flex items-center gap-2 text-sm font-bold text-hub-primary hover:underline">
              View all professionals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loadingMentalHealth ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => <Skeleton key={item} className="h-56 rounded-2xl" />)}
            </div>
          ) : mentalHealthError ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-hub-muted">
              Professional profiles are temporarily unavailable. <Link to="/psychological-support" className="font-semibold text-hub-primary underline">Browse the directory</Link>.
            </p>
          ) : mentalHealthProviders.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mentalHealthProviders.map((professional) => <ProviderCard key={professional.id} provider={professional} />)}
            </div>
          ) : (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-hub-muted">
              New professional profiles are being added. <Link to="/psychological-support" className="font-semibold text-hub-primary underline">Visit the directory</Link>.
            </p>
          )}
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Grow your plans" title="Business counselling" />
          <Link to="/business-counselling" className="inline-flex items-center gap-2 text-sm font-bold text-hub-primary hover:underline">
            View all advisors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loadingBusiness ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-56 rounded-2xl" />)}
          </div>
        ) : businessError ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-hub-muted">
            Advisor profiles are temporarily unavailable. <Link to="/business-counselling" className="font-semibold text-hub-primary underline">Browse the directory</Link>.
          </p>
        ) : businessAdvisors.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {businessAdvisors.map((professional) => <ProviderCard key={professional.id} provider={professional} />)}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-hub-muted">
            New advisor profiles are being added. <Link to="/business-counselling" className="font-semibold text-hub-primary underline">Visit the directory</Link>.
          </p>
        )}
      </section>

      <section id="resources" className="scroll-mt-20 border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="container-hub">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Learn and explore"
              title="Ideas and resources for everyday growth."
              body="Explore practical reading for wellbeing and building a business."
            />
            <Link to="/resources" className="inline-flex items-center gap-2 text-sm font-bold text-hub-primary hover:underline">
              Browse all resources <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loadingResources ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-52 rounded-2xl" />)}
            </div>
          ) : resources.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {resources.slice(0, 4).map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
            </div>
          ) : (
            <div className="rounded-2xl bg-hub-background p-7 sm:p-9">
              <BookOpen className="h-7 w-7 text-hub-primary" />
              <h3 className="mt-4 font-landing text-xl font-medium text-hub-text">Explore the learning library</h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-hub-muted">
                Browse wellbeing guides and business-development resources in the Nsangiza Hub library.
              </p>
              <Link to="/resources" className="mt-4 inline-flex items-center gap-2 font-bold text-hub-primary">
                Visit the library <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2rem] bg-[#edf7ed] lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-7 sm:p-10 lg:p-12">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-hub-primary shadow-sm">
                <CalendarDays className="h-6 w-6" />
              </span>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-hub-primary">Learn together</p>
              <h2 className="mt-2 max-w-lg font-landing text-3xl font-medium leading-tight text-hub-text sm:text-4xl">Seminars for stronger minds and stronger businesses.</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-hub-muted">
                Take part in learning sessions that bring practical ideas and professional guidance together.
              </p>
              <Link to="/register" className="mt-7 inline-flex items-center gap-2 rounded-full bg-hub-primary px-5 py-3 text-sm font-bold text-white hover:bg-hub-primary-dark">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative min-h-56 overflow-hidden lg:min-h-full">
              <img
                src="/images/cover-yoga.jpg"
                alt="A group taking part in a guided wellbeing session"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#edf7ed] via-[#edf7ed]/15 to-transparent lg:from-[#edf7ed]/70 lg:via-transparent" />
              <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-hub-text shadow-lg backdrop-blur">
                <Video className="h-4 w-4 text-hub-primary" /> Online or in person
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="relative isolate overflow-hidden bg-hub-primary py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[40px] border-white/10" />
        <Reveal className="container-hub relative text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">When you are ready</p>
          <h2 className="mx-auto mt-3 max-w-3xl font-landing text-3xl font-medium leading-tight sm:text-5xl">Your next step can start here.</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/80">
            Find psychological support, talk with a business advisor, or explore resources at your own pace.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/psychological-support">
              <Button size="lg" variant="secondary" className="w-full gap-2 rounded-full px-6 sm:w-auto">
                Find support <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/business-counselling" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10">
              Speak with an advisor <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
