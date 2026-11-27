import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { SubscriberStatus } from '@/data/types'

const MAP: Record<SubscriberStatus, { color: 'success' | 'warning' | 'error' | 'gray'; icon: string }> = {
  ativo: { color: 'success', icon: 'check' },
  trial: { color: 'warning', icon: 'clock' },
  inadimplente: { color: 'error', icon: 'alert-triangle' },
  cancelado: { color: 'gray', icon: 'x' },
}

/** Status pill for a subscriber / subscription lifecycle state. */
export default function StatusPill({ status }: { status: SubscriberStatus }) {
  const { t } = useTranslation()
  const cfg = MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`subscribers.statuses.${status}`)}
    </Badge>
  )
}
