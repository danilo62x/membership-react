import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useUiStore } from '@/stores/ui'
import {
  filterSubscribers,
  invoicesForSubscriber,
  paginate,
  sortSubscribersByNextCharge,
  subscriptionForSubscriber,
} from '@/data/query'
import { planById } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import SubscriberFilterBar from '@/components/mb/SubscriberFilterBar'
import SubscribersTable from '@/components/mb/SubscribersTable'
import StatusPill from '@/components/mb/StatusPill'
import InvoiceStatusPill from '@/components/mb/InvoiceStatusPill'
import Pagination from '@/components/ui/Pagination'
import Drawer from '@/components/ui/Drawer'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import type { Subscriber, SubscriberStatus } from '@/data/types'

const PAGE_SIZE = 8

export default function SubscribersPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('subscribers.title'))
  const subscribers = useSubStore((s) => s.subscribers)
  const subscriptions = useSubStore((s) => s.subscriptions)
  const invoices = useSubStore((s) => s.invoices)
  const filters = useSubStore((s) => s.subscriberFilters)
  const setFilters = useSubStore((s) => s.setSubscriberFilters)
  const resetFilters = useSubStore((s) => s.resetSubscriberFilters)
  const setStatus = useSubStore((s) => s.setSubscriberStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<Subscriber | null>(null)

  const filtered = useMemo(
    () => sortSubscribersByNextCharge(filterSubscribers(subscribers, filters)),
    [subscribers, filters]
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = paginate(filtered, Math.min(page, pageCount), PAGE_SIZE)

  const onChange = (patch: Partial<typeof filters>) => {
    setFilters(patch)
    setPage(1)
  }

  // keep the open drawer's data fresh after a status change
  const current = detail ? subscribers.find((s) => s.id === detail.id) ?? null : null
  const subscription = current ? subscriptionForSubscriber(subscriptions, current.id) : undefined
  const subInvoices = current ? invoicesForSubscriber(invoices, current.id) : []

  const changeStatus = (status: SubscriberStatus) => {
    if (!current) return
    setStatus(current.id, status)
    notify(t('subscribers.statusChanged', { status: t(`subscribers.statuses.${status}`) }))
  }

  return (
    <>
      <PageHeader
        title={t('subscribers.title')}
        subtitle={t('subscribers.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('subscribers.title') }]}
      />

      <div className="space-y-4">
        <SubscriberFilterBar filters={filters} onChange={onChange} onReset={resetFilters} />

        {filtered.length === 0 ? (
          <div className="surface-card rounded-2xl border">
            <EmptyState icon="users" title={t('subscribers.emptyTitle')} description={t('subscribers.emptyDesc')} />
          </div>
        ) : (
          <>
            <SubscribersTable data={pageRows} onRowClick={setDetail} />
            <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <Drawer open={current !== null} onClose={() => setDetail(null)} title={t('subscribers.detail.title')} width="max-w-lg">
        {current && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={current.name} size="lg" />
              <div>
                <p className="text-lg font-semibold text-heading">{current.name}</p>
                <p className="text-sm text-muted">{current.email}</p>
                <div className="mt-2"><StatusPill status={current.status} /></div>
              </div>
            </div>

            {/* Subscription */}
            <div className="rounded-xl border border-themed p-4">
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('subscribers.detail.subscription')}</h4>
              <dl className="space-y-2 text-sm">
                <Row label={t('subscribers.detail.plan')} value={`${planById(current.plan).name} · ${t(`plans.cycles.${current.cycle}`)}`} />
                <Row label={t('subscribers.detail.mrr')} value={formatCurrency(subscription?.mrr ?? 0, i18n.language)} />
                <Row label={t('subscribers.detail.started')} value={formatDate(current.startedAt, i18n.language)} />
                <Row label={t('subscribers.detail.nextCharge')} value={formatDate(current.nextCharge, i18n.language)} />
                <Row label={t('subscribers.detail.ltv')} value={formatCurrency(current.ltv, i18n.language)} />
              </dl>
            </div>

            {/* Invoices */}
            <div className="rounded-xl border border-themed p-4">
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('subscribers.detail.invoices')}</h4>
              <ul className="space-y-2">
                {subInvoices.length === 0 && <li className="text-sm text-muted">{t('subscribers.detail.noInvoices')}</li>}
                {subInvoices.map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium text-heading">{inv.number}</p>
                      <p className="text-xs text-muted">{formatDate(inv.date, i18n.language)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums text-body">{formatCurrency(inv.amount, i18n.language)}</span>
                      <InvoiceStatusPill status={inv.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              {current.status !== 'ativo' && (
                <button type="button" onClick={() => changeStatus('ativo')} className="flex items-center gap-1.5 rounded-lg bg-success-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-success-600">
                  <IconBase name="check" size={15} /> {t('subscribers.actions.activate')}
                </button>
              )}
              {current.status !== 'cancelado' && (
                <button type="button" onClick={() => changeStatus('cancelado')} className="flex items-center gap-1.5 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10">
                  <IconBase name="x" size={15} /> {t('subscribers.actions.cancel')}
                </button>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-body">{value}</dd>
    </div>
  )
}
