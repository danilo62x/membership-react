import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useSubStore } from '@/stores/sub'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { TextField } from '@/components/ui/FormikField'
import { planById } from '@/data/mock'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const notify = useUiStore((s) => s.notifySuccess)
  const plans = useSubStore((s) => s.plans)

  const [tab, setTab] = useState(0)
  const [notifs, setNotifs] = useState({ newSub: true, failedPayment: true, churnAlert: false, weekly: true })

  const ProfileTab = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' }}
      enableReinitialize
      onSubmit={(values) => {
        updateProfile({ name: values.name, email: values.email })
        notify(t('settings.savedToast'))
      }}
    >
      <Form className="max-w-lg space-y-5">
        <TextField name="name" label={t('settings.profile.name')} />
        <TextField name="email" type="email" label={t('settings.profile.email')} />
        <TextField name="role" label={t('settings.profile.role')} disabled />
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
          {t('common.save')}
        </button>
      </Form>
    </Formik>
  )

  const BillingTab = (
    <div className="max-w-lg space-y-5">
      <div className="rounded-xl border border-themed p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted">{t('settings.billing.gateway')}</p>
            <p className="font-medium text-heading">Stripe · Pagar.me</p>
          </div>
          <Badge color="success" dot>{t('settings.billing.connected')}</Badge>
        </div>
      </div>
      <div className="rounded-xl border border-themed p-5">
        <p className="text-sm text-muted">{t('settings.billing.payout')}</p>
        <p className="mt-1 font-medium text-heading">Banco 001 · Ag. 0001 · CC 12345-6</p>
      </div>
      <label className="flex items-center justify-between rounded-xl border border-themed p-5">
        <span className="text-sm text-body">{t('settings.billing.autoRetry')}</span>
        <SwitchToggle checked onChange={() => {}} />
      </label>
    </div>
  )

  const PlansTab = (
    <div className="space-y-3">
      {plans.map((p) => (
        <div key={p.id} className="flex items-center justify-between rounded-xl border border-themed p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={p.accent === 'success' ? 'crown' : p.accent === 'warning' ? 'gift' : 'star'} size={18} />
            </span>
            <div>
              <p className="font-medium text-heading">{planById(p.id).name}</p>
              <p className="text-xs text-muted">{p.benefitKeys.length} {t('settings.plans.benefits')}</p>
            </div>
          </div>
          <Badge color={p.active ? 'success' : 'gray'}>{p.active ? t('plansAdmin.active') : t('plansAdmin.archived')}</Badge>
        </div>
      ))}
      <p className="text-sm text-muted">{t('settings.plans.hint')}</p>
    </div>
  )

  const NotificationsTab = (
    <div className="max-w-lg space-y-3">
      {(['newSub', 'failedPayment', 'churnAlert', 'weekly'] as const).map((k) => (
        <label key={k} className="flex items-center justify-between rounded-xl border border-themed p-4">
          <div>
            <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}.title`)}</p>
            <p className="text-xs text-muted">{t(`settings.notifications.${k}.desc`)}</p>
          </div>
          <SwitchToggle checked={notifs[k]} onChange={(v) => { setNotifs((n) => ({ ...n, [k]: v })); notify(t('settings.savedToast')) }} />
        </label>
      ))}
    </div>
  )

  const ThemeRow = (
    <label className="mt-6 flex max-w-lg items-center justify-between rounded-xl border border-themed p-4">
      <span className="text-sm text-body">{t('settings.darkMode')}</span>
      <SwitchToggle checked={darkMode} onChange={setDarkMode} />
    </label>
  )

  return (
    <>
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('settings.title') }]}
      />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: <>{ProfileTab}{ThemeRow}</> },
            { label: t('settings.tabs.billing'), icon: 'credit-card', content: BillingTab },
            { label: t('settings.tabs.plans'), icon: 'layers', content: PlansTab },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: NotificationsTab },
          ]}
        />
      </div>
    </>
  )
}
