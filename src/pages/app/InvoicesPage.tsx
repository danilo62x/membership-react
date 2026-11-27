import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useUiStore } from '@/stores/ui'
import { filterInvoices, paginate, sortInvoicesByDateDesc } from '@/data/query'
import { planById } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/mb/KpiCard'
import InvoiceFilterBar from '@/components/mb/InvoiceFilterBar'
import InvoicesTable from '@/components/mb/InvoicesTable'
import InvoiceStatusPill from '@/components/mb/InvoiceStatusPill'
import Pagination from '@/components/ui/Pagination'
import Drawer from '@/components/ui/Drawer'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import type { Invoice } from '@/data/types'

const PAGE_SIZE = 10

export default function InvoicesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('invoices.title'))
  const invoices = useSubStore((s) => s.invoices)
  const subscribers = useSubStore((s) => s.subscribers)
  const filters = useSubStore((s) => s.invoiceFilters)
  const setFilters = useSubStore((s) => s.setInvoiceFilters)
  const resetFilters = useSubStore((s) => s.resetInvoiceFilters)
  const retryInvoice = useSubStore((s) => s.retryInvoice)
  const notify = useUiStore((s) => s.notifySuccess)

  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<Invoice | null>(null)

  const nameOf = (id: string) => subscribers.find((s) => s.id === id)?.name ?? '—'

  const filtered = useMemo(
    () => sortInvoicesByDateDesc(filterInvoices(invoices, filters, nameOf)),
    [invoices, filters, subscribers]
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = paginate(filtered, Math.min(page, pageCount), PAGE_SIZE)

  const totals = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'paga')
    const failed = invoices.filter((i) => i.status === 'falhou')
    const pending = invoices.filter((i) => i.status === 'pendente')
    const sum = (list: Invoice[]) => list.reduce((s, i) => s + i.amount, 0)
    return { paidSum: sum(paid), failed: failed.length, failedSum: sum(failed), pending: pending.length }
  }, [invoices])

  const onChange = (patch: Partial<typeof filters>) => {
    setFilters(patch)
    setPage(1)
  }

  const handleRetry = (inv: Invoice) => {
    retryInvoice(inv.id)
    notify(t('invoices.retrySuccess', { number: inv.number }))
    if (detail?.id === inv.id) setDetail({ ...inv, status: 'paga' })
  }

  return (
    <>
      <PageHeader
        title={t('invoices.title')}
        subtitle={t('invoices.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('invoices.title') }]}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <KpiCard title={t('invoices.kpis.collected')} value={formatCurrency(totals.paidSum, i18n.language)} icon="check-circle" accent="success" />
        <KpiCard title={t('invoices.kpis.failed')} value={formatCurrency(totals.failedSum, i18n.language)} icon="alert-triangle" accent="error" hint={t('invoices.kpis.failedCount', { count: totals.failed })} />
        <KpiCard title={t('invoices.kpis.pending')} value={String(totals.pending)} icon="clock" accent="warning" />
      </div>

      <div className="space-y-4">
        <InvoiceFilterBar filters={filters} onChange={onChange} onReset={resetFilters} onExport={() => notify(t('invoices.exported'))} />

        {filtered.length === 0 ? (
          <div className="surface-card rounded-2xl border">
            <EmptyState icon="file-invoice" title={t('invoices.emptyTitle')} description={t('invoices.emptyDesc')} />
          </div>
        ) : (
          <>
            <InvoicesTable data={pageRows} nameOf={nameOf} onRetry={handleRetry} onRowClick={setDetail} />
            <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <Drawer open={detail !== null} onClose={() => setDetail(null)} title={t('invoices.detail.title')}>
        {detail && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-muted">{detail.number}</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-heading">{formatCurrency(detail.amount, i18n.language)}</p>
              <div className="mt-2 flex justify-center"><InvoiceStatusPill status={detail.status} /></div>
            </div>
            <dl className="space-y-3 rounded-xl border border-themed p-4 text-sm">
              <Row label={t('invoices.detail.subscriber')} value={nameOf(detail.subscriberId)} />
              <Row label={t('invoices.detail.plan')} value={planById(detail.plan).name} />
              <Row label={t('invoices.detail.method')} value={t(`invoices.methods.${detail.method}`)} />
              <Row label={t('invoices.detail.date')} value={formatDate(detail.date, i18n.language)} />
            </dl>
            {detail.status !== 'paga' && (
              <button
                type="button"
                onClick={() => handleRetry(detail)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="refresh-cw" size={16} /> {t('invoices.retryFull')}
              </button>
            )}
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
