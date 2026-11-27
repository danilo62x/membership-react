import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { InvoiceStatus } from '@/data/types'

const MAP: Record<InvoiceStatus, { color: 'success' | 'warning' | 'error'; icon: string }> = {
  paga: { color: 'success', icon: 'check' },
  pendente: { color: 'warning', icon: 'clock' },
  falhou: { color: 'error', icon: 'x' },
}

/** Status pill for an invoice / payment state. */
export default function InvoiceStatusPill({ status }: { status: InvoiceStatus }) {
  const { t } = useTranslation()
  const cfg = MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`invoices.statuses.${status}`)}
    </Badge>
  )
}
