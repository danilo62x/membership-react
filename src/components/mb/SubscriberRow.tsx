import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import StatusPill from './StatusPill'
import { formatCurrency, formatDate } from '@/lib/format'
import { planById } from '@/data/mock'
import type { Subscriber } from '@/data/types'

interface Props {
  subscriber: Subscriber
  onClick?: (s: Subscriber) => void
}

/** A single subscriber table row (used inside SubscribersTable). */
export default function SubscriberRow({ subscriber, onClick }: Props) {
  const { t, i18n } = useTranslation()
  const plan = planById(subscriber.plan)

  return (
    <tr
      onClick={() => onClick?.(subscriber)}
      className="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={subscriber.name} src={subscriber.avatar} size="sm" />
          <div>
            <p className="font-medium text-heading">{subscriber.name}</p>
            <p className="text-xs text-muted">{subscriber.email}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3">
        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          {plan.name} · {t(`plans.cycles.${subscriber.cycle}`)}
        </span>
      </td>
      <td className="px-5 py-3">
        <StatusPill status={subscriber.status} />
      </td>
      <td className="px-5 py-3 text-muted">{formatDate(subscriber.nextCharge, i18n.language)}</td>
      <td className="px-5 py-3 text-right font-medium tabular-nums text-heading">
        {formatCurrency(subscriber.ltv, i18n.language)}
      </td>
    </tr>
  )
}
