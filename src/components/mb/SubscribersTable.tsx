import { useTranslation } from 'react-i18next'
import SubscriberRow from './SubscriberRow'
import type { Subscriber } from '@/data/types'

interface Props {
  data: Subscriber[]
  onRowClick?: (s: Subscriber) => void
}

/** Subscribers table (header + SubscriberRow body). */
export default function SubscribersTable({ data, onRowClick }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card overflow-hidden rounded-2xl border">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-5 py-3 font-medium">{t('subscribers.columns.subscriber')}</th>
              <th className="px-5 py-3 font-medium">{t('subscribers.columns.plan')}</th>
              <th className="px-5 py-3 font-medium">{t('subscribers.columns.status')}</th>
              <th className="px-5 py-3 font-medium">{t('subscribers.columns.nextCharge')}</th>
              <th className="px-5 py-3 text-right font-medium">{t('subscribers.columns.ltv')}</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  {t('common.noResults')}
                </td>
              </tr>
            )}
            {data.map((s) => (
              <SubscriberRow key={s.id} subscriber={s} onClick={onRowClick} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
