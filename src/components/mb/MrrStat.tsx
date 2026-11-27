import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import ApexChart from '@/components/ui/ApexChart'
import { formatCurrency, formatPercent } from '@/lib/format'
import type { SeriesPoint } from '@/data/types'

interface Props {
  value: number
  trend: number
  series: SeriesPoint[]
}

/** Big headline MRR metric with trend chip and inline sparkline-style area. */
export default function MrrStat({ value, trend, series }: Props) {
  const { t, i18n } = useTranslation()
  const up = trend >= 0

  return (
    <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">{t('dashboard.kpis.mrr')}</p>
          <h3 className="mt-1 text-3xl font-bold tabular-nums text-heading">
            {formatCurrency(value, i18n.language)}
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                up
                  ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
                  : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
              }`}
            >
              <IconBase name={up ? 'trending-up' : 'trending-down'} size={12} strokeWidth={2.4} />
              {formatPercent(trend, i18n.language, true)}
            </span>
            <span className="text-xs text-muted">{t('dashboard.vsLastMonth')}</span>
          </div>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="repeat" size={20} />
        </span>
      </div>

      <div className="mt-2 -mb-2">
        <ApexChart
          type="area"
          height={90}
          series={[{ name: t('dashboard.kpis.mrr'), data: series.map((p) => p.value) }]}
          options={{
            chart: { sparkline: { enabled: true } },
            stroke: { curve: 'smooth', width: 2 },
            fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0 } },
            tooltip: { y: { formatter: (v: number) => formatCurrency(v, i18n.language) } },
            xaxis: { categories: series.map((p) => p.label) },
          }}
        />
      </div>
    </div>
  )
}
