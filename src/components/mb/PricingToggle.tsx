import { useTranslation } from 'react-i18next'
import type { BillingCycle } from '@/data/types'

interface Props {
  cycle: BillingCycle
  onChange: (cycle: BillingCycle) => void
}

/** Monthly / annual billing-cycle switch with a "2 months free" hint. */
export default function PricingToggle({ cycle, onChange }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-center gap-4">
      <span className={`text-sm font-medium ${cycle === 'monthly' ? 'text-heading' : 'text-muted'}`}>
        {t('plans.monthly')}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={cycle === 'annual'}
        onClick={() => onChange(cycle === 'monthly' ? 'annual' : 'monthly')}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
          cycle === 'annual' ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-theme-xs transition ${
            cycle === 'annual' ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      <span className={`flex items-center gap-2 text-sm font-medium ${cycle === 'annual' ? 'text-heading' : 'text-muted'}`}>
        {t('plans.annual')}
        <span className="rounded-full bg-success-50 px-2 py-0.5 text-xs font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500">
          {t('plans.save')}
        </span>
      </span>
    </div>
  )
}
