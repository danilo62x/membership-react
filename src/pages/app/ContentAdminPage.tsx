import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useUiStore } from '@/stores/ui'
import { planById } from '@/data/mock'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import Badge from '@/components/ui/Badge'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'
import type { ContentKind, PlanTier } from '@/data/types'

const KIND_ICON: Record<ContentKind, string> = {
  article: 'file-text',
  lesson: 'layers',
  download: 'download',
}

export default function ContentAdminPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('contentAdmin.title'))
  const content = useSubStore((s) => s.content)
  const addContent = useSubStore((s) => s.addContent)
  const togglePublished = useSubStore((s) => s.toggleContentPublished)
  const notify = useUiStore((s) => s.notifySuccess)

  const [open, setOpen] = useState(false)

  const schema = Yup.object({
    title: Yup.string().required(t('contentAdmin.errors.title')),
    excerpt: Yup.string().required(t('contentAdmin.errors.excerpt')),
  })

  return (
    <>
      <PageHeader
        title={t('contentAdmin.title')}
        subtitle={t('contentAdmin.subtitle', { count: content.length })}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.contentAdmin') }]}
        action={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('contentAdmin.add')}
          </button>
        }
      />

      <div className="surface-card overflow-hidden rounded-2xl border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-themed text-muted">
                <th className="px-5 py-3 font-medium">{t('contentAdmin.columns.title')}</th>
                <th className="px-5 py-3 font-medium">{t('contentAdmin.columns.kind')}</th>
                <th className="px-5 py-3 font-medium">{t('contentAdmin.columns.requiredPlan')}</th>
                <th className="px-5 py-3 font-medium">{t('contentAdmin.columns.published')}</th>
                <th className="px-5 py-3 font-medium">{t('contentAdmin.columns.date')}</th>
              </tr>
            </thead>
            <tbody>
              {content.map((c) => (
                <tr key={c.id} className="border-b border-themed last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                        <IconBase name={KIND_ICON[c.kind]} size={16} />
                      </span>
                      <div>
                        <p className="font-medium text-heading">{c.title}</p>
                        <p className="line-clamp-1 max-w-xs text-xs text-muted">{c.excerpt}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted">{t(`content.kinds.${c.kind}`)}</td>
                  <td className="px-5 py-3">
                    <Badge color="brand" icon="lock">{planById(c.requiredPlan).name}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <SwitchToggle checked={c.published} onChange={() => { togglePublished(c.id); notify(t('contentAdmin.toggled')) }} size="sm" />
                  </td>
                  <td className="px-5 py-3 text-muted">{formatDate(c.publishedAt, i18n.language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ModalBase open={open} onClose={() => setOpen(false)} title={t('contentAdmin.addTitle')}>
        <Formik
          initialValues={{ title: '', excerpt: '', kind: 'article' as ContentKind, requiredPlan: 'pro' as PlanTier }}
          validationSchema={schema}
          onSubmit={(values, { resetForm }) => {
            addContent({
              title: values.title,
              excerpt: values.excerpt,
              kind: values.kind,
              requiredPlan: values.requiredPlan,
              publishedAt: new Date().toISOString(),
              duration: values.kind === 'download' ? '1 MB' : '10 min',
              gradient: 'from-brand-500 to-blue-light-500',
              published: true,
            })
            notify(t('contentAdmin.addedToast'))
            resetForm()
            setOpen(false)
          }}
        >
          <Form className="space-y-5">
            <TextField name="title" label={t('contentAdmin.fields.title')} />
            <TextAreaField name="excerpt" rows={3} label={t('contentAdmin.fields.excerpt')} />
            <div className="grid grid-cols-2 gap-4">
              <SelectField name="kind" label={t('contentAdmin.fields.kind')}>
                <option value="article">{t('content.kinds.article')}</option>
                <option value="lesson">{t('content.kinds.lesson')}</option>
                <option value="download">{t('content.kinds.download')}</option>
              </SelectField>
              <SelectField name="requiredPlan" label={t('contentAdmin.fields.requiredPlan')}>
                <option value="basico">{t('plans.tiers.basico')}</option>
                <option value="pro">{t('plans.tiers.pro')}</option>
                <option value="premium">{t('plans.tiers.premium')}</option>
              </SelectField>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.create')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
