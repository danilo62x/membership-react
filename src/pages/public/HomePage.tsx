import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useCheckoutStore } from '@/stores/checkout'
import IconBase from '@/components/ui/IconBase'
import PlanCard from '@/components/mb/PlanCard'
import PricingToggle from '@/components/mb/PricingToggle'
import type { BillingCycle, Plan } from '@/data/types'

const BENEFITS = [
  { icon: 'layers', key: 'library' },
  { icon: 'repeat', key: 'recurring' },
  { icon: 'crown', key: 'exclusive' },
  { icon: 'users', key: 'community' },
  { icon: 'shield-check', key: 'cancel' },
  { icon: 'trending-up', key: 'updates' },
]

const STATS = [
  { value: '12k+', key: 'members' },
  { value: '320+', key: 'contents' },
  { value: '4.9', key: 'rating' },
  { value: '96%', key: 'retention' },
]

const TESTIMONIALS = ['t1', 't2', 't3']
const FAQS = ['q1', 'q2', 'q3', 'q4']

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const navigate = useNavigate()
  const plans = useSubStore((s) => s.plans).filter((p) => p.active)
  const cycle = useCheckoutStore((s) => s.cycle)
  const setCycle = useCheckoutStore((s) => s.setCycle)
  const selectPlan = useCheckoutStore((s) => s.selectPlan)
  const [openFaq, setOpenFaq] = useState<string | null>('q1')

  const choose = (p: Plan) => {
    selectPlan(p.id)
    navigate('/assinar')
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        </div>
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-16 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-themed bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <IconBase name="gift" size={14} /> {t('home.hero.badge')}
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-heading sm:text-5xl">
            {t('home.hero.title')}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">{t('home.hero.subtitle')}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/assinar"
              className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('home.hero.ctaPrimary')} <IconBase name="arrow-right" size={18} />
            </Link>
            <Link
              to="/planos"
              className="flex h-12 items-center justify-center rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('home.hero.ctaSecondary')}
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.key}>
                <p className="text-3xl font-bold text-heading">{s.value}</p>
                <p className="mt-1 text-sm text-muted">{t(`home.stats.${s.key}`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-heading">{t('home.benefits.title')}</h2>
          <p className="mt-3 text-muted">{t('home.benefits.subtitle')}</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.key} className="surface-card rounded-2xl border p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={b.icon} size={22} />
              </span>
              <h3 className="mt-4 font-semibold text-heading">{t(`home.benefits.items.${b.key}.title`)}</h3>
              <p className="mt-1.5 text-sm text-muted">{t(`home.benefits.items.${b.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section className="bg-card-bg surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-heading">{t('home.plans.title')}</h2>
            <p className="mt-3 text-muted">{t('home.plans.subtitle')}</p>
          </div>
          <div className="mt-8">
            <PricingToggle cycle={cycle} onChange={(c: BillingCycle) => setCycle(c)} />
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {plans.map((p) => (
              <PlanCard key={p.id} plan={p} cycle={cycle} onSelect={choose} />
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted">
            <Link to="/planos" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              {t('home.plans.compare')} →
            </Link>
          </p>
        </div>
      </section>

      {/* Social proof */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-heading">{t('home.social.title')}</h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((id) => (
            <figure key={id} className="surface-card rounded-2xl border p-6">
              <div className="flex gap-1 text-warning-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconBase key={i} name="star" size={16} />
                ))}
              </div>
              <blockquote className="mt-4 text-sm text-body">"{t(`home.social.${id}.quote`)}"</blockquote>
              <figcaption className="mt-4 text-sm font-medium text-heading">
                {t(`home.social.${id}.author`)}
                <span className="block text-xs font-normal text-muted">{t(`home.social.${id}.role`)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-heading">{t('home.faq.title')}</h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((id) => {
            const open = openFaq === id
            return (
              <div key={id} className="surface-card overflow-hidden rounded-xl border">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-medium text-heading">{t(`home.faq.${id}.q`)}</span>
                  <IconBase name="chevron-down" size={18} className={`shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <p className="px-5 pb-4 text-sm text-muted">{t(`home.faq.${id}.a`)}</p>}
              </div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center">
          <h2 className="text-3xl font-bold text-white">{t('home.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-50">{t('home.cta.subtitle')}</p>
          <Link
            to="/assinar"
            className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            {t('home.cta.button')} <IconBase name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}
