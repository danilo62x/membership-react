import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import ContentCard from '@/components/mb/ContentCard'
import IconBase from '@/components/ui/IconBase'
import type { ContentKind } from '@/data/types'

const KINDS: (ContentKind | 'all')[] = ['all', 'article', 'lesson', 'download']

export default function ContentPage() {
  const { t } = useTranslation()
  usePageTitle(t('content.pageTitle'))
  const content = useSubStore((s) => s.content).filter((c) => c.published)
  const [kind, setKind] = useState<(typeof KINDS)[number]>('all')

  const filtered = kind === 'all' ? content : content.filter((c) => c.kind === kind)

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('content.heading')}</h1>
        <p className="mt-4 text-muted">{t('content.subheading')}</p>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              kind === k
                ? 'bg-brand-500 text-white'
                : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t(`content.kindsPlural.${k}`)}
          </button>
        ))}
      </div>

      {/* Anonymous visitors see everything locked. */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <ContentCard key={item.id} item={item} viewerPlan={null} />
        ))}
      </div>

      <div className="surface-card mt-12 flex flex-col items-center gap-4 rounded-2xl border p-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase name="lock" size={22} />
          </span>
          <div>
            <h3 className="font-semibold text-heading">{t('content.unlockTitle')}</h3>
            <p className="text-sm text-muted">{t('content.unlockDesc')}</p>
          </div>
        </div>
        <Link
          to="/assinar"
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('content.unlockCta')} <IconBase name="arrow-right" size={16} />
        </Link>
      </div>
    </div>
  )
}
