import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Brain, BriefcaseBusiness, CalendarDays, CheckCircle2, Video } from 'lucide-react'
import { ScrollReveal } from '../../components/ScrollReveal'

const SERVICE_CARDS = [
  {
    icon: Brain,
    label: 'Psychological Support & Mental Health',
    title: 'Feel heard. Find a way forward.',
    description: 'Connect with psychologists and counsellors for support with stress, anxiety, grief, relationships, wellbeing and life transitions.',
    points: ['Explore reviewed professional profiles', 'Compare focus areas and availability', 'Choose online or in-person options where offered'],
    href: '/psychological-support',
    action: 'Find psychological support',
    image: '/images/resources/counselling.jpg',
    imageAlt: 'A supportive counselling conversation',
    tone: 'bg-[#f4faf5]',
  },
  {
    icon: BriefcaseBusiness,
    label: 'Business Counselling & Development',
    title: 'Build with practical guidance.',
    description: 'Talk with business advisors about planning, marketing, start-ups, operations, finance and sustainable growth.',
    points: ['Find guidance for your business stage', 'Explore planning and development topics', 'Choose an advisor whose experience fits your goals'],
    href: '/business-counselling',
    action: 'Meet a business advisor',
    image: '/images/resources/growth.jpg',
    imageAlt: 'Green growth representing business development',
    tone: 'bg-[#f8f9f0]',
  },
]

const WAYS_TO_START = [
  { icon: CalendarDays, title: 'Appointments', body: 'Review availability and request a consultation that fits your schedule.' },
  { icon: Video, title: 'Flexible formats', body: 'Choose from the consultation formats listed on each professional profile.' },
  { icon: BookOpen, title: 'Learning resources', body: 'Browse educational resources and seminars alongside professional guidance.' },
]

export default function Services() {
  return (
    <div className="landing-page overflow-x-clip">
      <section className="landing-hero relative overflow-hidden bg-[#edf7ed]">
        <div className="pointer-events-none absolute -left-28 top-6 h-64 w-64 rounded-full bg-[#d9f2d9]/70" />
        <div className="container-hub relative grid min-h-[310px] items-center gap-8 pb-12 pt-10 sm:py-14 md:grid-cols-[1fr_0.8fr]">
          <ScrollReveal className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">Services</p>
            <h1 className="mt-4 max-w-2xl font-landing text-4xl font-light leading-tight tracking-tight text-hub-text sm:text-5xl">
              Find the guidance that fits your next step.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-hub-muted sm:text-lg">
              Explore two focused services in one welcoming place: psychological support and business counselling.
            </p>
          </ScrollReveal>
          <ScrollReveal className="relative mx-auto w-full max-w-[310px] lg:mr-0" delay={0.08}>
            <div className="absolute -inset-3 rounded-full border-[10px] border-[#55b64e] sm:-inset-4" />
            <img
              src="/images/resources/conversation.jpg"
              alt="A calm conversation with a professional"
              className="relative aspect-square w-full rounded-full object-cover shadow-xl shadow-hub-text/10"
            />
            <div className="pointer-events-none absolute -bottom-5 -left-12 hidden h-20 w-20 bg-[radial-gradient(#a9dca3_1.5px,transparent_1.5px)] [background-size:12px_12px] sm:block" />
          </ScrollReveal>
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">Choose where to begin</p>
          <h2 className="mt-3 font-landing text-3xl font-medium leading-tight tracking-tight text-hub-text sm:text-4xl">
            The right kind of support for what matters to you.
          </h2>
          <p className="mt-4 leading-relaxed text-hub-muted">
            Learn about each service, then connect to its directory to explore professionals and available options.
          </p>
        </ScrollReveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {SERVICE_CARDS.map(({ icon: Icon, label, title, description, points, href, action, image, imageAlt, tone }, index) => (
            <ScrollReveal key={label} delay={index * 0.08}>
              <article className={`h-full overflow-hidden rounded-[1.75rem] border border-slate-200 ${tone} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
                <img src={image} alt={imageAlt} loading="lazy" className="aspect-[2/1] w-full object-cover" />
                <div className="p-6 sm:p-8">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-hub-primary shadow-sm">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-hub-primary">{label}</p>
                  <h3 className="mt-2 font-landing text-2xl font-medium text-hub-text sm:text-3xl">{title}</h3>
                  <p className="mt-4 leading-relaxed text-hub-muted">{description}</p>
                  <ul className="mt-5 space-y-2.5">
                    {points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-hub-text">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-hub-primary" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link to={href} className="mt-7 inline-flex items-center gap-2 rounded-full bg-hub-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-hub-primary-dark">
                    {action} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="container-hub">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">More ways to grow</p>
            <h2 className="mt-3 font-landing text-3xl font-medium leading-tight text-hub-text sm:text-4xl">
              Guidance can continue beyond a conversation.
            </h2>
          </ScrollReveal>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {WAYS_TO_START.map(({ icon: Icon, title, body }, index) => (
              <ScrollReveal key={title} delay={index * 0.08}>
                <article className="h-full rounded-2xl border border-slate-200 bg-[#fbfdfb] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hub-primary-light text-hub-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-landing text-lg font-medium text-hub-text">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-hub-muted">{body}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/resources" className="inline-flex items-center gap-2 font-bold text-hub-primary hover:underline">
              Browse the learning library <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <ScrollReveal className="relative overflow-hidden rounded-[2rem] bg-hub-primary p-8 text-center text-white sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">When you are ready</p>
          <h2 className="mx-auto mt-3 max-w-3xl font-landing text-3xl font-medium leading-tight sm:text-4xl">
            Your next step can start here.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/80">
            Explore the directory that feels right for you, or read how Nsangiza Hub works.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/psychological-support" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
              Psychological support <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/business-counselling" className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10">
              Business counselling
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  )
}
