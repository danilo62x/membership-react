import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import {
  churnSeries,
  cohortRetention,
  dashboardMetrics,
  mrrSeries,
  newSubsSeries,
  revenueByPlan,
  subscribersByStatus,
} from '@/data/query'
import { planById } from '@/data/mock'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/mb/KpiCard'
import ChurnChart from '@/components/mb/ChurnChart'
import ApexChart from '@/components/ui/ApexChart'

function retentionColor(pct: number): string {
  if (pct >= 90) return 'bg-brand-500 text-white'
  if (pct >= 80) return 'bg-brand-400/80 text-white'
  if (pct >= 70) return 'bg-brand-300/70 text-brand-900 dark:text-white'
  if (pct >= 60) return 'bg-brand-200/70 text-brand-900 dark:text-brand-50'
  if (pct > 0) return 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
  return 'bg-transparent text-transparent'
}

export default function ReportsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('reports.title'))
  const subscribers = useSubStore((s) => s.subscribers)
  const subscriptions = useSubStore((s) => s.subscriptions)

  const metrics = useMemo(() => dashboardMetrics(subscribers, subscriptions), [subscribers, subscriptions])
  const mrr = useMemo(() => mrrSeries(), [])
  const churn = useMemo(() => churnSeries(), [])
  const newSubs = useMemo(() => newSubsSeries(), [])
  const byPlan = useMemo(() => revenueByPlan(subscriptions), [subscriptions])
  const byStatus = useMemo(() => subscribersByStatus(subscribers), [subscribers])
  const cohorts = useMemo(() => cohortRetention(), [])
  const maxMonths = Math.max(...cohorts.map((c) => c.retention.length))

  return (
    <>
      <PageHeader
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('reports.title') }]}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('reports.kpis.arr')} value={formatCurrency(metrics.arr, i18n.language)} icon="repeat" accent="brand" />
        <KpiCard title={t('reports.kpis.avgLtv')} value={formatCurrency(metrics.avgLtv, i18n.language)} icon="dollar" accent="success" />
        <KpiCard title={t('reports.kpis.churn')} value={formatPercent(metrics.churnRate, i18n.language)} icon="trending-down" accent="error" />
        <KpiCard title={t('reports.kpis.active')} value={formatNumber(metrics.activeSubscribers, i18n.language)} icon="users" accent="info" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('reports.mrrTitle')}</h3>
          <p className="text-sm text-muted">{t('reports.mrrSubtitle')}</p>
          <ApexChart
            type="bar"
            height={280}
            series={[{ name: t('dashboard.kpis.mrr'), data: mrr.map((p) => p.value) }]}
            options={{
              plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
              xaxis: { categories: mrr.map((p) => p.label) },
              yaxis: { labels: { formatter: (v: number) => formatCurrency(v, i18n.language) } },
              tooltip: { y: { formatter: (v: number) => formatCurrency(v, i18n.language) } },
            }}
          />
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('reports.churnTitle')}</h3>
          <p className="text-sm text-muted">{t('reports.churnSubtitle')}</p>
          <div className="mt-2"><ChurnChart series={churn} /></div>
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('reports.newSubsTitle')}</h3>
          <p className="text-sm text-muted">{t('reports.newSubsSubtitle')}</p>
          <ApexChart
            type="area"
            height={280}
            series={[{ name: t('dashboard.kpis.newThisMonth'), data: newSubs.map((p) => p.value) }]}
            options={{
              colors: ['#12b76a'],
              fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0 } },
              xaxis: { categories: newSubs.map((p) => p.label) },
            }}
          />
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('reports.distributionTitle')}</h3>
          <p className="text-sm text-muted">{t('reports.distributionSubtitle')}</p>
          <ApexChart
            type="donut"
            height={280}
            series={byStatus.map((s) => s.count)}
            options={{
              labels: byStatus.map((s) => t(`subscribers.statuses.${s.status}`)),
              colors: ['#12b76a', '#f79009', '#f04438', '#98a2b3'],
              legend: { position: 'bottom' },
              plotOptions: { pie: { donut: { size: '68%' } } },
            }}
          />
        </div>
      </div>

      {/* Revenue by plan table */}
      <div className="surface-card mt-6 overflow-hidden rounded-2xl border">
        <div className="border-b border-themed px-6 py-4">
          <h3 className="font-semibold text-heading">{t('reports.revenueByPlanTitle')}</h3>
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-6 py-3 font-medium">{t('reports.plan')}</th>
              <th className="px-6 py-3 text-right font-medium">{t('reports.mrr')}</th>
              <th className="px-6 py-3 text-right font-medium">{t('reports.share')}</th>
            </tr>
          </thead>
          <tbody>
            {byPlan.map((r) => {
              const total = byPlan.reduce((s, x) => s + x.value, 0) || 1
              return (
                <tr key={r.plan} className="border-b border-themed last:border-0">
                  <td className="px-6 py-3 font-medium text-heading">{planById(r.plan).name}</td>
                  <td className="px-6 py-3 text-right tabular-nums text-body">{formatCurrency(r.value, i18n.language)}</td>
                  <td className="px-6 py-3 text-right tabular-nums text-muted">{formatPercent((r.value / total) * 100, i18n.language)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Cohort retention heatmap */}
      <div className="surface-card mt-6 overflow-hidden rounded-2xl border">
        <div className="border-b border-themed px-6 py-4">
          <h3 className="font-semibold text-heading">{t('reports.cohortTitle')}</h3>
          <p className="text-sm text-muted">{t('reports.cohortSubtitle')}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-sm">
            <thead>
              <tr className="border-b border-themed text-muted">
                <th className="px-4 py-3 text-left font-medium">{t('reports.cohort')}</th>
                <th className="px-4 py-3 font-medium">{t('reports.size')}</th>
                {Array.from({ length: maxMonths }).map((_, i) => (
                  <th key={i} className="px-4 py-3 font-medium">{t('reports.month', { n: i })}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.map((c) => (
                <tr key={c.cohort} className="border-b border-themed last:border-0">
                  <td className="px-4 py-3 text-left font-medium text-heading">{c.cohort}</td>
                  <td className="px-4 py-3 text-muted">{c.size}</td>
                  {Array.from({ length: maxMonths }).map((_, i) => {
                    const pct = c.retention[i]
                    return (
                      <td key={i} className="px-2 py-2">
                        {pct != null ? (
                          <span className={`inline-flex h-9 w-full min-w-12 items-center justify-center rounded-md text-xs font-medium ${retentionColor(pct)}`}>
                            {formatPercent(pct, i18n.language)}
                          </span>
                        ) : (
                          <span className="text-gray-300 dark:text-gray-700">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
