import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { EMPTY_INVOICE_FILTERS, type InvoiceFilters } from '@/data/query'
import type { InvoiceStatus } from '@/data/types'

interface Props {
  filters: InvoiceFilters
  onChange: (patch: Partial<InvoiceFilters>) => void
  onReset: () => void
  onExport?: () => void
}

const STATUSES: InvoiceStatus[] = ['paga', 'pendente', 'falhou']

const selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

export default function InvoiceFilterBar({ filters, onChange, onReset, onExport }: Props) {
  const { t } = useTranslation()
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(EMPTY_INVOICE_FILTERS)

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
            placeholder={t('invoices.searchPlaceholder')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select className={selectClass} value={filters.status} onChange={(e) => onChange({ status: e.target.value as InvoiceFilters['status'] })}>
            <option value="">{t('invoices.filters.allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{t(`invoices.statuses.${s}`)}</option>
            ))}
          </select>

          <select className={selectClass} value={filters.period} onChange={(e) => onChange({ period: e.target.value as InvoiceFilters['period'] })}>
            <option value="all">{t('invoices.filters.allPeriods')}</option>
            <option value="30d">{t('invoices.filters.last30')}</option>
            <option value="90d">{t('invoices.filters.last90')}</option>
            <option value="12m">{t('invoices.filters.last12m')}</option>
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

          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="download" size={15} /> {t('common.export')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
