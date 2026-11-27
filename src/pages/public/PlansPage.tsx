import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useCheckoutStore } from '@/stores/checkout'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import PlanCard from '@/components/mb/PlanCard'
import PricingToggle from '@/components/mb/PricingToggle'
import type { Plan, PlanTier } from '@/data/types'

// Comparison matrix rows (i18n keys) mapped to which tiers include them.
const MATRIX: { key: string; tiers: PlanTier[] }[] = [
  { key: 'contentLibrary', tiers: ['basico', 'pro', 'premium'] },
  { key: 'community', tiers: ['basico', 'pro', 'premium'] },
  { key: 'mobileAccess', tiers: ['basico', 'pro', 'premium'] },
  { key: 'liveLessons', tiers: ['pro', 'premium'] },
  { key: 'downloads', tiers: ['pro', 'premium'] },
  { key: 'certificates', tiers: ['pro', 'premium'] },
  { key: 'prioritySupport', tiers: ['pro', 'premium'] },
  { key: 'oneOnOne', tiers: ['premium'] },
  { key: 'exclusiveEvents', tiers: ['premium'] },
  { key: 'earlyAccess', tiers: ['premium'] },
  { key: 'apiAccess', tiers: ['premium'] },
]

const TIERS: PlanTier[] = ['basico', 'pro', 'premium']

export default function PlansPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('plans.pageTitle'))
  const navigate = useNavigate()
  const plans = useSubStore((s) => s.plans).filter((p) => p.active)
  const cycle = useCheckoutStore((s) => s.cycle)
  const setCycle = useCheckoutStore((s) => s.setCycle)
  const selectPlan = useCheckoutStore((s) => s.selectPlan)

  const choose = (p: Plan) => {
    selectPlan(p.id)
    navigate('/assinar')
  }

  const priceFor = (tier: PlanTier) => {
    const p = plans.find((x) => x.id === tier)
    if (!p) return '—'
    return formatCurrency(cycle === 'annual' ? p.priceAnnual / 12 : p.priceMonthly, i18n.language)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('plans.heading')}</h1>
        <p className="mt-4 text-muted">{t('plans.subheading')}</p>
      </div>

      <div className="mt-8">
        <PricingToggle cycle={cycle} onChange={setCycle} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {plans.map((p) => (
          <PlanCard key={p.id} plan={p} cycle={cycle} onSelect={choose} />
        ))}
      </div>

      {/* Comparison table */}
      <div className="mt-16">
        <h2 className="text-center text-2xl font-bold text-heading">{t('plans.comparison')}</h2>
        <div className="surface-card mt-8 overflow-hidden rounded-2xl border">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed">
                  <th className="px-5 py-4 font-medium text-muted">{t('plans.feature')}</th>
                  {TIERS.map((tier) => (
                    <th key={tier} className="px-5 py-4 text-center font-semibold text-heading">
                      {t(`plans.tiers.${tier}`)}
                      <span className="block text-xs font-normal text-muted">{priceFor(tier)}{t('plans.perMonth')}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX.map((row) => (
                  <tr key={row.key} className="border-b border-themed last:border-0">
                    <td className="px-5 py-3 text-body">{t(`plans.benefits.${row.key}`)}</td>
                    {TIERS.map((tier) => (
                      <td key={tier} className="px-5 py-3 text-center">
                        {row.tiers.includes(tier) ? (
                          <IconBase name="check" size={18} strokeWidth={2.5} className="mx-auto text-success-500" />
                        ) : (
                          <IconBase name="minus" size={16} className="mx-auto text-gray-300 dark:text-gray-600" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
