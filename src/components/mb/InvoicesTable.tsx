import { useTranslation } from 'react-i18next'
import InvoiceRow from './InvoiceRow'
import type { Invoice } from '@/data/types'

interface Props {
  data: Invoice[]
  nameOf: (subscriberId: string) => string
  onRetry?: (inv: Invoice) => void
  onRowClick?: (inv: Invoice) => void
}

/** Invoices table (header + InvoiceRow body). */
export default function InvoicesTable({ data, nameOf, onRetry, onRowClick }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card overflow-hidden rounded-2xl border">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-5 py-3 font-medium">{t('invoices.columns.number')}</th>
              <th className="px-5 py-3 font-medium">{t('invoices.columns.subscriber')}</th>
              <th className="px-5 py-3 font-medium">{t('invoices.columns.method')}</th>
              <th className="px-5 py-3 font-medium">{t('invoices.columns.date')}</th>
              <th className="px-5 py-3 font-medium">{t('invoices.columns.status')}</th>
              <th className="px-5 py-3 text-right font-medium">{t('invoices.columns.amount')}</th>
              <th className="px-5 py-3 text-right font-medium">{t('invoices.columns.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-muted">
                  {t('common.noResults')}
                </td>
              </tr>
            )}
            {data.map((inv) => (
              <InvoiceRow
                key={inv.id}
                invoice={inv}
                subscriberName={nameOf(inv.subscriberId)}
                onRetry={onRetry}
                onClick={onRowClick}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
