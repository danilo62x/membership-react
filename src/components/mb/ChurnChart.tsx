import { useTranslation } from 'react-i18next'
import ApexChart from '@/components/ui/ApexChart'
import { formatPercent } from '@/lib/format'
import type { SeriesPoint } from '@/data/types'

interface Props {
  series: SeriesPoint[]
  height?: number
}

/** Churn-rate line chart over the period (lower is better). */
export default function ChurnChart({ series, height = 280 }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <ApexChart
      type="line"
      height={height}
      series={[{ name: t('reports.churnRate'), data: series.map((p) => p.value) }]}
      options={{
        colors: ['#f04438'],
        stroke: { curve: 'smooth', width: 3 },
        markers: { size: 4, strokeWidth: 0 },
        xaxis: { categories: series.map((p) => p.label) },
        yaxis: {
          labels: { formatter: (v: number) => formatPercent(v, i18n.language) },
        },
        tooltip: { y: { formatter: (v: number) => formatPercent(v, i18n.language) } },
      }}
    />
  )
}
