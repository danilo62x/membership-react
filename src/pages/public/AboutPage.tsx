import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { icon: 'crown', key: 'quality' },
  { icon: 'users', key: 'community' },
  { icon: 'repeat', key: 'consistency' },
]

const TEAM = ['ceo', 'cpo', 'editor']

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.pageTitle'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('about.heading')}</h1>
        <p className="mt-4 text-muted">{t('about.subheading')}</p>
      </div>

      <div className="surface-card mt-12 rounded-3xl border p-8 sm:p-12">
        <p className="text-lg leading-relaxed text-body">{t('about.story')}</p>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-3">
        {VALUES.map((v) => (
          <div key={v.key} className="surface-card rounded-2xl border p-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={v.icon} size={24} />
            </span>
            <h3 className="mt-4 font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
            <p className="mt-1.5 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
          </div>
        ))}
      </div>

      <div className="mt-16">
        <h2 className="text-center text-2xl font-bold text-heading">{t('about.teamTitle')}</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {TEAM.map((m) => (
            <div key={m} className="surface-card rounded-2xl border p-6 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-xl font-bold text-white">
                {t(`about.team.${m}.name`).charAt(0)}
              </span>
              <h3 className="mt-4 font-semibold text-heading">{t(`about.team.${m}.name`)}</h3>
              <p className="text-sm text-muted">{t(`about.team.${m}.role`)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 text-center">
        <Link to="/assinar" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
          {t('about.cta')} <IconBase name="arrow-right" size={18} />
        </Link>
      </div>
    </div>
  )
}
