import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import InvoiceStatusPill from './InvoiceStatusPill'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Invoice } from '@/data/types'

interface Props {
  invoice: Invoice
  subscriberName: string
  onRetry?: (inv: Invoice) => void
  onClick?: (inv: Invoice) => void
}

const METHOD_ICON: Record<Invoice['method'], string> = {
  'credit-card': 'credit-card',
  pix: 'pix',
  boleto: 'file-invoice',
}

/** A single invoice table row with method, status and a retry action. */
export default function InvoiceRow({ invoice, subscriberName, onRetry, onClick }: Props) {
  const { t, i18n } = useTranslation()
  const canRetry = invoice.status !== 'paga'

  return (
    <tr
      onClick={() => onClick?.(invoice)}
      className="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <td className="px-5 py-3 font-medium text-heading">{invoice.number}</td>
      <td className="px-5 py-3 text-body">{subscriberName}</td>
      <td className="px-5 py-3">
        <span className="inline-flex items-center gap-1.5 text-muted">
          <IconBase name={METHOD_ICON[invoice.method]} size={15} />
          {t(`invoices.methods.${invoice.method}`)}
        </span>
      </td>
      <td className="px-5 py-3 text-muted">{formatDate(invoice.date, i18n.language)}</td>
      <td className="px-5 py-3">
        <InvoiceStatusPill status={invoice.status} />
      </td>
      <td className="px-5 py-3 text-right font-medium tabular-nums text-heading">
        {formatCurrency(invoice.amount, i18n.language)}
      </td>
      <td className="px-5 py-3 text-right">
        {canRetry && onRetry && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onRetry(invoice)
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="refresh-cw" size={13} /> {t('invoices.retry')}
          </button>
        )}
      </td>
    </tr>
  )
}
