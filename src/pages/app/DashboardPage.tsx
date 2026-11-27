import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import {
  churnSeries,
  dashboardMetrics,
  mrrSeries,
  revenueByPlan,
  sortSubscribersByNextCharge,
} from '@/data/query'
import { planById } from '@/data/mock'
import { formatCurrency, formatDate, formatNumber, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/mb/KpiCard'
import MrrStat from '@/components/mb/MrrStat'
import ChurnChart from '@/components/mb/ChurnChart'
import ApexChart from '@/components/ui/ApexChart'
import Avatar from '@/components/ui/Avatar'
import StatusPill from '@/components/mb/StatusPill'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const subscribers = useSubStore((s) => s.subscribers)
  const subscriptions = useSubStore((s) => s.subscriptions)

  const metrics = useMemo(() => dashboardMetrics(subscribers, subscriptions), [subscribers, subscriptions])
  const mrr = useMemo(() => mrrSeries(), [])
  const churn = useMemo(() => churnSeries(), [])
  const byPlan = useMemo(() => revenueByPlan(subscriptions), [subscriptions])

  const recent = useMemo(
    () => [...subscribers].sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt)).slice(0, 5),
    [subscribers]
  )
  const upcoming = useMemo(
    () =>
      sortSubscribersByNextCharge(subscribers.filter((s) => s.status === 'ativo' || s.status === 'trial')).slice(0, 5),
    [subscribers]
  )

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), icon: 'dashboard' }]}
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sm:col-span-2 xl:col-span-1 xl:row-span-1">
          <MrrStat value={metrics.mrr} trend={metrics.mrrTrend} series={mrr} />
        </div>
        <KpiCard
          title={t('dashboard.kpis.activeSubscribers')}
          value={formatNumber(metrics.activeSubscribers, i18n.language)}
          icon="users"
          accent="success"
          trend="up"
          trendValue={formatPercent(metrics.activeTrend, i18n.language, true)}
          hint={t('dashboard.kpis.trialsHint', { count: metrics.trials })}
        />
        <KpiCard
          title={t('dashboard.kpis.churn')}
          value={formatPercent(metrics.churnRate, i18n.language)}
          icon="trending-down"
          accent={metrics.churnTrend <= 0 ? 'success' : 'error'}
          trend={metrics.churnTrend <= 0 ? 'up' : 'down'}
          trendValue={formatPercent(metrics.churnTrend, i18n.language, true)}
          hint={t('dashboard.kpis.churnHint')}
        />
        <KpiCard
          title={t('dashboard.kpis.newThisMonth')}
          value={formatNumber(metrics.newThisMonth, i18n.language)}
          icon="gift"
          accent="brand"
          hint={t('dashboard.kpis.arrHint', { arr: formatCurrency(metrics.arr, i18n.language) })}
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-heading">{t('dashboard.mrrChart.title')}</h3>
              <p className="text-sm text-muted">{t('dashboard.mrrChart.subtitle')}</p>
            </div>
          </div>
          <ApexChart
            type="area"
            height={300}
            series={[{ name: t('dashboard.kpis.mrr'), data: mrr.map((p) => p.value) }]}
            options={{
              fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0 } },
              xaxis: { categories: mrr.map((p) => p.label) },
              yaxis: { labels: { formatter: (v: number) => formatCurrency(v, i18n.language) } },
              tooltip: { y: { formatter: (v: number) => formatCurrency(v, i18n.language) } },
            }}
          />
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('dashboard.revenueByPlan.title')}</h3>
          <p className="text-sm text-muted">{t('dashboard.revenueByPlan.subtitle')}</p>
          <ApexChart
            type="donut"
            height={300}
            series={byPlan.map((r) => r.value)}
            options={{
              labels: byPlan.map((r) => planById(r.plan).name),
              colors: ['#465fff', '#12b76a', '#f79009'],
              legend: { position: 'bottom' },
              tooltip: { y: { formatter: (v: number) => formatCurrency(v, i18n.language) } },
              plotOptions: { pie: { donut: { size: '68%' } } },
            }}
          />
        </div>
      </div>

      {/* Churn + lists */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('dashboard.churnChart.title')}</h3>
          <p className="text-sm text-muted">{t('dashboard.churnChart.subtitle')}</p>
          <div className="mt-2">
            <ChurnChart series={churn} height={240} />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-heading">{t('dashboard.recent.title')}</h3>
            <Link to="/app/assinantes" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              {t('common.viewAll')}
            </Link>
          </div>
          <ul className="space-y-4">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center gap-3">
                <Avatar name={s.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{s.name}</p>
                  <p className="truncate text-xs text-muted">{planById(s.plan).name}</p>
                </div>
                <StatusPill status={s.status} />
              </li>
            ))}
          </ul>
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-heading">{t('dashboard.upcoming.title')}</h3>
            <Link to="/app/faturas" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              {t('common.viewAll')}
            </Link>
          </div>
          <ul className="space-y-4">
            {upcoming.map((s) => (
              <li key={s.id} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name="credit-card" size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{s.name}</p>
                  <p className="truncate text-xs text-muted">{formatDate(s.nextCharge, i18n.language)}</p>
                </div>
                <span className="text-sm font-medium tabular-nums text-heading">
                  {formatCurrency(
                    s.cycle === 'annual' ? planById(s.plan).priceAnnual : planById(s.plan).priceMonthly,
                    i18n.language
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
