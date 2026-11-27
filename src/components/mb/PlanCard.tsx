import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { BillingCycle, Plan } from '@/data/types'

interface Props {
  plan: Plan
  cycle: BillingCycle
  /** mark as the visitor's currently selected plan */
  selected?: boolean
  onSelect?: (plan: Plan) => void
  ctaLabel?: string
}

const ACCENT_ICON: Record<Plan['accent'], string> = {
  brand: 'star',
  success: 'crown',
  warning: 'gift',
}

/** Public pricing card with monthly/annual price and benefit checklist. */
export default function PlanCard({ plan, cycle, selected, onSelect, ctaLabel }: Props) {
  const { t, i18n } = useTranslation()
  const price = cycle === 'annual' ? plan.priceAnnual / 12 : plan.priceMonthly
  const highlighted = plan.popular

  return (
    <div
      className={`surface-card relative flex flex-col rounded-2xl border p-6 transition ${
        highlighted ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : ''
      } ${selected ? 'ring-2 ring-brand-500' : ''}`}
    >
      {highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white">
          {t('plans.mostPopular')}
        </span>
      )}

      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name={ACCENT_ICON[plan.accent]} size={20} />
        </span>
        <div>
          <h3 className="text-lg font-semibold text-heading">{plan.name}</h3>
          <p className="text-xs text-muted">{t(`plans.tagline.${plan.id}`)}</p>
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-1">
        <span className="text-3xl font-bold text-heading">{formatCurrency(price, i18n.language)}</span>
        <span className="text-sm text-muted">{t('plans.perMonth')}</span>
      </div>
      <p className="mt-1 text-xs text-muted">
        {cycle === 'annual'
          ? t('plans.billedAnnually', { total: formatCurrency(plan.priceAnnual, i18n.language) })
          : t('plans.billedMonthly')}
      </p>

      <button
        type="button"
        onClick={() => onSelect?.(plan)}
        className={`mt-6 flex h-11 w-full items-center justify-center rounded-lg text-sm font-medium transition ${
          highlighted
            ? 'bg-brand-500 text-white hover:bg-brand-600'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
        }`}
      >
        {ctaLabel ?? t('plans.choose')}
      </button>

      <ul className="mt-6 space-y-3">
        {plan.benefitKeys.map((bk) => (
          <li key={bk} className="flex items-start gap-2.5 text-sm text-body">
            <IconBase name="check" size={16} strokeWidth={2.5} className="mt-0.5 text-success-500" />
            {t(`plans.benefits.${bk}`)}
          </li>
        ))}
      </ul>
    </div>
  )
}
