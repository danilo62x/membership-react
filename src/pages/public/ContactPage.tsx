import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField } from '@/components/ui/FormikField'

const CHANNELS = [
  { icon: 'mail', key: 'email', value: 'suporte@membros.com' },
  { icon: 'message-circle', key: 'chat', value: '24/7' },
  { icon: 'help', key: 'help', value: 'help.membros.com' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.pageTitle'))
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('contact.errors.name')),
    email: Yup.string().email(t('contact.errors.emailInvalid')).required(t('contact.errors.email')),
    message: Yup.string().min(10, t('contact.errors.messageShort')).required(t('contact.errors.message')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('contact.heading')}</h1>
        <p className="mt-4 text-muted">{t('contact.subheading')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          {CHANNELS.map((c) => (
            <div key={c.key} className="surface-card flex items-center gap-3 rounded-2xl border p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={c.icon} size={20} />
              </span>
              <div>
                <p className="text-sm font-medium text-heading">{t(`contact.channels.${c.key}`)}</p>
                <p className="text-sm text-muted">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="surface-card rounded-2xl border p-6 lg:col-span-2 md:p-8">
          <Formik
            initialValues={{ name: '', email: '', message: '' }}
            validationSchema={schema}
            onSubmit={(values, { resetForm }) => {
              notify(t('contact.success'))
              resetForm()
            }}
          >
            <Form className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField name="name" label={t('contact.fields.name')} placeholder={t('contact.fields.namePlaceholder')} />
                <TextField name="email" type="email" label={t('contact.fields.email')} placeholder="voce@email.com" />
              </div>
              <TextAreaField name="message" label={t('contact.fields.message')} rows={5} placeholder={t('contact.fields.messagePlaceholder')} />
              <button type="submit" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <IconBase name="send" size={16} /> {t('contact.send')}
              </button>
            </Form>
          </Formik>
        </div>
      </div>
    </div>
  )
}
