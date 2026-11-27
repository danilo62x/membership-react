import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { EMPTY_SUBSCRIBER_FILTERS, type SubscriberFilters } from '@/data/query'
import type { PlanTier, SubscriberStatus } from '@/data/types'

interface Props {
  filters: SubscriberFilters
  onChange: (patch: Partial<SubscriberFilters>) => void
  onReset: () => void
}

const PLANS: PlanTier[] = ['basico', 'pro', 'premium']
const STATUSES: SubscriberStatus[] = ['ativo', 'trial', 'inadimplente', 'cancelado']

const selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

export default function SubscriberFilterBar({ filters, onChange, onReset }: Props) {
  const { t } = useTranslation()
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(EMPTY_SUBSCRIBER_FILTERS)

  return (
    <div className="surface-card rounded-2xl border p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={t('subscribers.searchPlaceholder')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select className={selectClass} value={filters.plan} onChange={(e) => onChange({ plan: e.target.value as SubscriberFilters['plan'] })}>
            <option value="">{t('subscribers.filters.allPlans')}</option>
            {PLANS.map((p) => (
              <option key={p} value={p}>{t(`plans.tiers.${p}`)}</option>
            ))}
          </select>

          <select className={selectClass} value={filters.status} onChange={(e) => onChange({ status: e.target.value as SubscriberFilters['status'] })}>
            <option value="">{t('subscribers.filters.allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{t(`subscribers.statuses.${s}`)}</option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="x" size={15} /> {t('common.clear')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
