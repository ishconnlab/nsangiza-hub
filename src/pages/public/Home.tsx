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
  Play,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Video,
} from 'lucide-react'
import { ProviderCard } from '../../components/ProviderCard'
import { ResourceCard } from '../../components/ResourceCard'
import { TeamMemberCard } from '../../components/TeamMemberCard'
import { ScrollReveal } from '../../components/ScrollReveal'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Skeleton } from '../../components/ui/skeleton'
import { useProfessionals } from '../../services/professionals'
import { useFeaturedResources } from '../../services/resources'
import { useTeamMembers } from '../../services/team'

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
  const { data: teamData, isLoading: loadingTeam, isError: teamError } = useTeamMembers()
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
  const teamMembers = teamData?.data.members ?? []

  return (
    <div className="landing-page overflow-x-clip">
      <section id="home" className="landing-hero relative scroll-mt-20 overflow-hidden bg-[#edf7ed]">
        <div className="pointer-events-none absolute -left-28 top-6 h-72 w-72 rounded-full bg-[#d9f2d9]/70 sm:top-10" />
        <div className="container-hub relative grid min-h-[540px] items-center gap-10 pb-14 pt-10 sm:py-16 md:min-h-[420px] md:grid-cols-[1.05fr_0.95fr] md:gap-4 md:pb-16 lg:min-h-[570px] lg:grid-cols-[1.04fr_0.96fr] lg:py-16 lg:pb-20">
          <ScrollReveal className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-hub-primary/15 bg-white/80 px-4 py-2 text-xs font-bold tracking-wide text-hub-primary shadow-sm">
              <Sparkles className="h-4 w-4" />
              Support and guidance, made for Rwanda
            </div>
            <h1 className="mt-6 max-w-[16ch] font-landing text-[2.8rem] font-medium leading-[1.08] tracking-[-0.045em] text-hub-text sm:text-5xl md:text-[2.25rem] lg:text-[3.8rem]">
              Care for your
              <span className="block text-hub-primary">wellbeing.</span>
              <span className="block">Find your next step.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-hub-muted sm:text-lg">
              Find confidential psychological support or practical business counselling in one welcoming place.
              Choose a professional and take the next step at your own pace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row md:flex-col md:items-start md:gap-2 lg:flex-row lg:items-center lg:gap-3">
              <Button asChild size="lg" className="h-12 w-full gap-2 rounded-xl px-6 font-semibold shadow-lg shadow-hub-primary/15 sm:w-auto">
                <Link to="/psychological-support">
                  Find support <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 w-full gap-2 rounded-xl border-hub-primary/30 bg-white/85 px-6 font-semibold sm:w-auto">
                <Link to="/business-counselling">
                  <BriefcaseBusiness className="h-4 w-4" />
                  Business counselling
                </Link>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-hub-muted">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-hub-primary" />Private by default</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-hub-primary" />Online or in person</span>
            </div>
            <Link to="/how-it-works" className="group mt-7 inline-flex items-center gap-3 rounded-full pr-4 text-sm font-semibold text-hub-text transition-colors hover:text-hub-primary">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-hub-primary text-white shadow-md transition-transform group-hover:scale-105">
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              See how Nsangiza Hub works
            </Link>
          </ScrollReveal>

          <div className="landing-hero-media anim-pop relative mx-auto w-full max-w-[600px] md:mr-[-1.5rem] lg:mr-[-2rem] xl:ml-auto">
            <div className="absolute -inset-3 rounded-[48%_0_0_48%] border-[10px] border-[#55b64e] sm:-inset-5 sm:border-[14px]" />
            <div className="relative aspect-[1/0.88] overflow-hidden rounded-[48%_0_0_48%] bg-hub-primary/10">
              <img
                src="/images/resources/counselling.jpg"
                alt="A quiet moment during a counselling conversation"
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hub-text/35 via-transparent to-transparent" />
              <div className="hero-float absolute bottom-5 left-5 right-5 rounded-2xl border border-white/60 bg-white/95 p-4 shadow-xl backdrop-blur sm:bottom-8 sm:left-8 sm:right-8 sm:p-5">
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
          <ScrollReveal className="relative mx-auto min-h-[350px] w-full max-w-xl sm:min-h-[430px]">
            <div className="absolute left-5 top-4 h-28 w-28 rounded-full bg-hub-primary-light sm:left-10 sm:top-6" />
            <img
              src="/images/cover-breath.jpg"
              alt="A person taking a quiet moment to pause and breathe"
              loading="lazy"
              className="absolute left-0 top-0 h-[78%] w-[62%] rounded-[2rem] object-cover shadow-xl shadow-hub-text/10"
            />
            <img
              src="/images/cover-community.jpg"
              alt="A group standing together in a moment of connection"
              loading="lazy"
              className="absolute bottom-0 right-0 h-[70%] w-[58%] rotate-2 rounded-[2rem] border-8 border-white object-cover shadow-xl shadow-hub-text/10 transition-transform duration-500 hover:rotate-0 motion-reduce:transition-none"
            />
            <div className="absolute bottom-3 left-2 z-10 flex max-w-[270px] items-center gap-3 rounded-3xl bg-white p-4 shadow-xl sm:bottom-5 sm:left-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-hub-primary-light text-hub-primary">
                <Brain className="h-5 w-5" />
              </span>
              <p className="text-sm font-semibold leading-snug text-hub-text">A little support can make room for a new way forward.</p>
            </div>
          </ScrollReveal>
          <ScrollReveal className="lg:py-8" delay={0.08}>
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
          </ScrollReveal>
        </div>
      </section>

      <section id="services" className="relative isolate scroll-mt-20 overflow-hidden bg-[#edf7ed] py-16 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border-[32px] border-white/60" />
        <div className="container-hub relative">
          <ScrollReveal className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Our services"
              title="A healthier mind. A stronger next step."
              body="Two focused services, with real professionals ready to help you move forward."
            />
            <Link to="/services" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-hub-text px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-hub-primary">
              Explore services <ArrowRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <ScrollReveal>
              <Card className="group h-full overflow-hidden rounded-[2rem] border-0 bg-hub-primary text-white transition-all duration-300 hover:-translate-y-1 sm:hover:-rotate-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:rotate-0">
                <CardContent className="flex h-full flex-col p-7 sm:p-9">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white">
                    <Brain className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-white/75">Psychological Support & Mental Health</p>
                  <h3 className="mt-2 max-w-md font-landing text-2xl font-medium text-white sm:text-3xl">Feel heard. Find a way forward.</h3>
                  <p className="mt-4 max-w-xl flex-1 leading-relaxed text-white/85">
                    Connect with psychologists and counsellors for support with stress, anxiety, grief, relationships, wellbeing and life transitions.
                  </p>
                  <Link to="/psychological-support" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
                    Explore mental-health support <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <Card className="group h-full overflow-hidden rounded-[2rem] border-0 bg-[#3b7857] text-white transition-all duration-300 hover:-translate-y-1 sm:hover:rotate-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:rotate-0">
                <CardContent className="flex h-full flex-col p-7 sm:p-9">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white">
                    <BriefcaseBusiness className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-white/75">Business Counselling & Development</p>
                  <h3 className="mt-2 max-w-md font-landing text-2xl font-medium text-white sm:text-3xl">Build with practical guidance.</h3>
                  <p className="mt-4 max-w-xl flex-1 leading-relaxed text-white/85">
                    Work with experienced advisors on business planning, marketing, start-ups, operations, finance and sustainable growth.
                  </p>
                  <Link to="/business-counselling" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
                    Meet a business advisor <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="container-hub grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <ScrollReveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">A thoughtful way forward</p>
            <h2 className="mt-3 font-landing text-3xl font-medium leading-tight text-hub-text sm:text-4xl">Support should meet you where you are.</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-hub-muted">
              You decide where to begin and what to share. We make it easier to find professional guidance without pressure or judgement.
            </p>
            <Link to="/safety" className="mt-6 inline-flex items-center gap-2 font-bold text-hub-primary underline decoration-hub-primary/40 underline-offset-4 hover:decoration-hub-primary">
              Read about safety and privacy <ArrowRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>
          <div className="grid gap-3 sm:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }, index) => (
              <ScrollReveal key={title} delay={index * 0.08}>
                <div className="h-full rounded-3xl border border-slate-200 bg-[#f8fbf7] p-5 transition-all duration-300 hover:-rotate-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:rotate-0">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-hub-primary-light text-hub-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-landing font-medium text-hub-text">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-hub-muted">{description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <SectionHeading
            eyebrow="How it works"
            title="A clear path from finding support to taking action."
            body="Start with what matters to you. There is no single right way to begin."
          />
        </ScrollReveal>
        <div className="relative mt-10 grid gap-4 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-7 hidden border-t border-dashed border-hub-primary/30 md:block" />
          {steps.map(([number, title, description], index) => (
            <ScrollReveal key={number} delay={index * 0.08}>
              <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:rotate-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:rotate-0">
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-hub-primary text-sm font-extrabold text-white shadow-md">
                  {number}
                </span>
                <h3 className="mt-5 font-landing text-lg font-medium text-hub-text">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-hub-muted">{description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section id="team" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="container-hub">
          <ScrollReveal className="mx-auto max-w-3xl text-center">
            <SectionHeading
              eyebrow="Our team"
              title="Meet the people behind Nsangiza Hub."
              body="The team that helps bring our psychological support and business counselling services together."
            />
          </ScrollReveal>
          {loadingTeam ? (
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => <Skeleton key={item} className="h-64 rounded-2xl" />)}
            </div>
          ) : teamError ? (
            <p className="mt-8 rounded-2xl border border-slate-200 bg-hub-background p-6 text-center text-sm text-hub-muted">
              Team profiles are temporarily unavailable. <Link to="/help/contact" className="font-semibold text-hub-primary underline">Contact us</Link>.
            </p>
          ) : teamMembers.length ? (
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.map((member) => (
                <ScrollReveal key={member.id}>
                  <TeamMemberCard member={member} />
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-hub-background p-6 text-center text-sm text-hub-muted">
              Staff profiles will appear here once they are added by the Nsangiza Hub team.
            </p>
          )}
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => <Skeleton key={item} className="h-52 rounded-2xl" />)}
            </div>
          ) : resources.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {resources.slice(0, 3).map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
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
        <ScrollReveal>
          <div className="relative isolate min-h-[360px] overflow-hidden rounded-[2rem] bg-hub-text sm:min-h-[420px]">
            <img
              src="/images/cover-yoga.jpg"
              alt="A group taking part in a guided wellbeing session"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-hub-text/90 via-hub-text/55 to-hub-text/10" />
            <div className="relative z-10 flex min-h-[360px] max-w-3xl flex-col justify-center p-7 text-white sm:min-h-[420px] sm:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">Learn together</p>
              <h2 className="mt-3 max-w-2xl font-landing text-3xl font-medium leading-tight sm:text-4xl">
                Seminars for stronger minds and stronger businesses.
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-white/85">
                Take part in learning sessions that bring practical ideas and professional guidance together.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/how-it-works" className="inline-flex items-center gap-2 rounded-full border border-white/50 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10">
                  See how it works <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-hub-text shadow-lg backdrop-blur">
              <CalendarDays className="h-4 w-4 text-hub-primary" aria-hidden="true" /> Seminars and guided learning
            </div>
          </div>
        </ScrollReveal>
      </section>

      <section className="relative isolate overflow-hidden bg-[#edf7ed] py-16 sm:py-20">
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[32px] border-white/60" />
        <div className="container-hub relative">
          <ScrollReveal>
            <div className="grid overflow-hidden rounded-[2rem] bg-hub-primary text-white shadow-xl lg:grid-cols-[1.05fr_0.95fr]">
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">When you are ready</p>
                <h2 className="mt-3 max-w-xl font-landing text-3xl font-medium leading-tight sm:text-4xl">Your next step can start here.</h2>
                <p className="mt-4 max-w-xl leading-relaxed text-white/85">
                  Find psychological support, talk with a business advisor, or explore resources at your own pace.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/psychological-support" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
                    Find support <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/business-counselling" className="inline-flex items-center gap-2 rounded-full border border-white/50 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10">
                    Speak with an advisor <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="relative min-h-[260px] overflow-hidden lg:min-h-[360px]">
                <img
                  src="/images/cover-community.jpg"
                  alt="People standing together in a moment of connection"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-hub-primary/35 to-transparent lg:bg-gradient-to-r lg:from-hub-primary/25 lg:to-transparent" />
                <div className="hero-float absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-hub-text shadow-lg backdrop-blur">
                  <Video className="h-4 w-4 text-hub-primary" aria-hidden="true" /> Online or in person
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
