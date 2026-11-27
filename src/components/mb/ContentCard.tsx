import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { formatDate } from '@/lib/format'
import { PLAN_RANK } from '@/data/types'
import { planById } from '@/data/mock'
import type { ContentItem, PlanTier } from '@/data/types'

interface Props {
  item: ContentItem
  /** the viewer's current plan; undefined = anonymous visitor (everything locked) */
  viewerPlan?: PlanTier | null
  onOpen?: (item: ContentItem) => void
}

const KIND_ICON: Record<ContentItem['kind'], string> = {
  article: 'file-text',
  lesson: 'layers',
  download: 'download',
}

/** Vitrine card for exclusive content; locked unless the viewer's plan is high enough. */
export default function ContentCard({ item, viewerPlan, onOpen }: Props) {
  const { t, i18n } = useTranslation()
  const unlocked = viewerPlan != null && PLAN_RANK[viewerPlan] >= PLAN_RANK[item.requiredPlan]
  const requiredName = planById(item.requiredPlan).name

  return (
    <button
      type="button"
      onClick={() => unlocked && onOpen?.(item)}
      className={`surface-card group relative flex flex-col overflow-hidden rounded-2xl border text-left transition ${
        unlocked ? 'hover:shadow-theme-md' : 'cursor-default'
      }`}
    >
      <div className={`relative h-32 bg-gradient-to-br ${item.gradient}`}>
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          <IconBase name={KIND_ICON[item.kind]} size={13} />
          {t(`content.kinds.${item.kind}`)}
        </span>
        <span
          className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur ${
            unlocked ? 'bg-white/85 text-success-700' : 'bg-black/35 text-white'
          }`}
        >
          <IconBase name={unlocked ? 'unlock' : 'lock'} size={13} />
          {unlocked ? t('content.unlocked') : requiredName}
        </span>
        {!unlocked && <div className="absolute inset-0 bg-gray-900/30" />}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-heading">{item.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{item.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <IconBase name="clock" size={13} /> {item.duration}
          </span>
          <span>{formatDate(item.publishedAt, i18n.language)}</span>
        </div>
      </div>

      {!unlocked && (
        <div className="border-t border-themed px-4 py-2.5 text-center text-xs font-medium text-brand-600 dark:text-brand-400">
          {t('content.requiresPlan', { plan: requiredName })}
        </div>
      )}
    </button>
  )
}
