import { Link } from 'react-router-dom'
import { ArrowRight, HeartHandshake, LockKeyhole, ShieldCheck } from 'lucide-react'
import { ScrollReveal } from '../../components/ScrollReveal'

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Reviewed professionals',
    description: 'Profiles are reviewed before professionals appear in the public directory.',
  },
  {
    icon: LockKeyhole,
    title: 'Privacy matters',
    description: 'Appointments and conversations are designed for a private, respectful experience.',
  },
  {
    icon: HeartHandshake,
    title: 'Your pace comes first',
    description: 'Choose where to begin and what kind of support feels right for you.',
  },
]

export default function About() {
  return (
    <div className="landing-page overflow-x-clip">
      <section className="relative isolate overflow-hidden bg-[#edf7ed]">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[34px] border-white/50" />
        <div className="container-hub relative grid min-h-[330px] items-center gap-8 py-12 md:grid-cols-[1.05fr_0.95fr] sm:py-16">
          <ScrollReveal className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">About Nsangiza Hub</p>
            <h1 className="mt-4 max-w-2xl font-landing text-4xl font-light leading-tight tracking-tight text-hub-text sm:text-5xl">
              Support for a healthier next step.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-hub-muted sm:text-lg">
              A welcoming place to find psychological support, grow a business, and learn at your own pace.
            </p>
          </ScrollReveal>
          <ScrollReveal className="relative mx-auto w-full max-w-lg" delay={0.08}>
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-tr-[2rem] border-r-2 border-t-2 border-hub-primary/40" />
            <img
              src="/images/cover-community.jpg"
              alt="People taking part in a supportive group conversation"
              className="relative aspect-[1.45] w-full rounded-[2rem] object-cover shadow-xl shadow-hub-text/10"
            />
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:left-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-hub-primary-light text-hub-primary">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <p className="max-w-[190px] text-sm font-semibold leading-snug text-hub-text">Practical guidance, with care.</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="container-hub grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
        <ScrollReveal className="relative">
          <div className="absolute -left-4 -top-4 h-24 w-24 rounded-tl-[2rem] border-l-2 border-t-2 border-hub-primary/40" />
          <img
            src="/images/cover-breath.jpg"
            alt="A quiet moment to pause and reflect"
            loading="lazy"
            className="relative aspect-[1.2] w-full rounded-[2rem] object-cover shadow-xl shadow-hub-text/10"
          />
        </ScrollReveal>
        <ScrollReveal className="lg:py-6" delay={0.08}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">A place to begin</p>
          <h2 className="mt-3 font-landing text-3xl font-medium leading-tight tracking-tight text-hub-text sm:text-4xl">
            Finding support should feel clear, not complicated.
          </h2>
          <p className="mt-5 leading-relaxed text-hub-muted">
            Nsangiza Hub brings people together with reviewed professionals and useful learning. Whether you are looking for emotional support or guidance for your business, you can explore options and decide on a next step that works for you.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/services" className="inline-flex items-center gap-2 rounded-full bg-hub-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-hub-primary-dark">
              Explore our services <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/#team" className="inline-flex items-center gap-2 rounded-full border border-hub-primary/30 bg-white px-5 py-3 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
              Meet the team
            </Link>
          </div>
        </ScrollReveal>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="container-hub">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-hub-primary">What guides us</p>
            <h2 className="mt-3 font-landing text-3xl font-medium leading-tight text-hub-text sm:text-4xl">
              Thoughtful support, built around people.
            </h2>
          </ScrollReveal>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, description }, index) => (
              <ScrollReveal key={title} delay={index * 0.08}>
                <article className="h-full rounded-2xl border border-slate-200 bg-[#fbfdfb] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hub-primary-light text-hub-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-landing text-lg font-medium text-hub-text">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-hub-muted">{description}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-hub py-16 sm:py-20">
        <ScrollReveal className="grid gap-6 rounded-[2rem] bg-hub-primary p-7 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Two focused areas</p>
            <h2 className="mt-3 max-w-2xl font-landing text-3xl font-medium leading-tight sm:text-4xl">
              Psychological support and business counselling.
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/80">
              Explore the service that fits what matters to you today. Your next step is yours to choose.
            </p>
          </div>
          <Link to="/services" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-hub-primary transition-colors hover:bg-hub-primary-light">
            View services <ArrowRight className="h-4 w-4" />
          </Link>
        </ScrollReveal>
      </section>
    </div>
  )
}
