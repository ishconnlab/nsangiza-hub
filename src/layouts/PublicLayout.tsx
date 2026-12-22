import { Suspense, useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, UserPlus } from 'lucide-react'
import Brand from '../components/Brand'
import { Loading } from '../components/PageHeader'
import { LanguageSwitcher } from '../components/nav/LanguageSwitcher'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../components/ui/sheet'
import { useAuth } from '../hooks/auth-context'
import { useI18n } from '../i18n/LanguageProvider'
import { dashboardPathFor } from '../router/guards'

const NAV_LINKS: { to: string; key: 'nav.home' | 'nav.about' | 'nav.services' | 'nav.resources' | 'footer.contact' }[] = [
  { to: '/#home', key: 'nav.home' },
  { to: '/about', key: 'nav.about' },
  { to: '/services', key: 'nav.services' },
  { to: '/#resources', key: 'nav.resources' },
  { to: '/#contact', key: 'footer.contact' },
]

export default function PublicLayout() {
  const { isAuthenticated, user, onboardingComplete } = useAuth()
  const { t } = useI18n()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const dashboardPath = user?.role === 'USER' && !onboardingComplete ? '/onboarding' : dashboardPathFor(user?.role)

  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return
    const id = decodeURIComponent(location.hash.slice(1))
    const frame = window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash, location.pathname])

  return (
    <div className="public-layout flex min-h-screen flex-col bg-hub-background">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="container-hub flex h-16 items-center justify-between gap-3 sm:h-[4.5rem]">
          <Brand to="/" className="shrink-0" />
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0 text-xs font-semibold text-hub-muted md:flex lg:text-[0.8125rem] xl:gap-1" aria-label="Main">
            {NAV_LINKS.map((item) => {
              const [path, hash] = item.to.split('#')
              const active = location.pathname === path && (
                hash ? location.hash === `#${hash}` || (hash === 'home' && !location.hash) : true
              )
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap rounded-full px-2 py-2 transition-colors lg:px-2.5 xl:px-3 ${active ? 'bg-hub-primary-light text-hub-primary' : 'hover:bg-hub-primary-light/70 hover:text-hub-primary'}`}
                >
                  {t(item.key)}
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="focus-ring hidden h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-sm font-medium text-hub-muted transition-colors hover:bg-slate-50 hover:text-hub-primary xl:inline-flex" />
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="hidden h-10 items-center gap-1.5 rounded-full bg-hub-primary px-4 text-sm font-medium text-white transition-colors hover:bg-hub-primary-dark sm:inline-flex"
              >
                {t('nav.dashboard')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-hub-primary hover:bg-hub-primary-light xl:inline-flex"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                    className="hidden h-10 items-center gap-1.5 rounded-xl bg-hub-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-hub-primary-dark sm:inline-flex"
                >
                  <UserPlus className="h-4 w-4" />
                  {t('nav.getStarted')}
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('nav.menu')}
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full text-hub-muted transition-colors hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{t('nav.menu')}</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium text-hub-text transition-colors hover:bg-hub-primary-light/60"
                >
                  {t(item.key)}
                </Link>
              ))}
            </nav>
            <div className="my-4 h-px bg-slate-200" />
            <LanguageSwitcher
              block
              className="focus-ring flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-hub-muted"
            />
            <div className="mt-4 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-hub-primary px-4 text-sm font-medium text-white"
                >
                  {t('nav.dashboard')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-hub-primary px-4 text-sm font-medium text-white"
                  >
                    <UserPlus className="h-4 w-4" />
                    {t('nav.getStarted')}
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 px-4 text-sm font-medium text-hub-primary"
                  >
                    {t('nav.login')}
                  </Link>
                </>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <main className="flex-1">
        <Suspense fallback={<Loading label="Loading…" />}>
          <Outlet />
        </Suspense>
      </main>
      <footer id="contact" className="scroll-mt-20 border-t border-hub-primary/10 bg-[#edf7ed]">
        <div className="container-hub grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr] lg:py-14">
          <div>
            <Brand />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-hub-muted">{t('footer.tagline')}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-hub-primary">
              <span className="h-2 w-2 rounded-full bg-hub-primary" />
              {t('footer.private')}
            </p>
          </div>
          <div>
            <h2 className="font-bold text-hub-text">{t('footer.explore')}</h2>
            <nav className="mt-4 flex flex-col items-start gap-3 text-sm text-hub-muted" aria-label={t('footer.explore')}>
              <Link to="/psychological-support" className="hover:text-hub-primary">{t('nav.psychologicalSupport')}</Link>
              <Link to="/business-counselling" className="hover:text-hub-primary">{t('nav.businessCounselling')}</Link>
              <Link to="/services" className="hover:text-hub-primary">{t('nav.services')}</Link>
              <Link to="/resources" className="hover:text-hub-primary">{t('footer.wellbeing')}</Link>
              <Link to="/how-it-works" className="hover:text-hub-primary">{t('footer.howItWorks')}</Link>
            </nav>
          </div>
          <div>
            <h2 className="font-bold text-hub-text">{t('footer.company')}</h2>
            <nav className="mt-4 flex flex-col items-start gap-3 text-sm text-hub-muted" aria-label={t('footer.company')}>
              <Link to="/about" className="hover:text-hub-primary">{t('nav.about')}</Link>
              <Link to="/#team" className="hover:text-hub-primary">{t('nav.team')}</Link>
              <Link to="/join" className="hover:text-hub-primary">{t('footer.forProfessionals')}</Link>
              <Link to="/safety" className="hover:text-hub-primary">{t('footer.safety')}</Link>
              <Link to="/help/contact" className="hover:text-hub-primary">{t('footer.contact')}</Link>
              <Link to="/privacy" className="hover:text-hub-primary">{t('footer.privacy')}</Link>
              <Link to="/terms" className="hover:text-hub-primary">{t('footer.terms')}</Link>
            </nav>
          </div>
        </div>
        <div className="border-t border-slate-100">
          <div className="container-hub flex flex-col gap-2 py-4 text-xs text-hub-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© Nsangiza Hub. All rights reserved.</p>
            <p className="max-w-2xl leading-relaxed">{t('footer.crisis')}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
