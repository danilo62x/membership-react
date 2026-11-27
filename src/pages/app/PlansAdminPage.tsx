import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { TextField } from '@/components/ui/FormikField'
import type { Plan } from '@/data/types'

export default function PlansAdminPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('plansAdmin.title'))
  const plans = useSubStore((s) => s.plans)
  const updatePlan = useSubStore((s) => s.updatePlan)
  const archivePlan = useSubStore((s) => s.archivePlan)
  const notify = useUiStore((s) => s.notifySuccess)

  const [editing, setEditing] = useState<Plan | null>(null)

  const activeCount = useMemo(() => plans.filter((p) => p.active).length, [plans])

  const schema = Yup.object({
    name: Yup.string().required(t('plansAdmin.errors.name')),
    priceMonthly: Yup.number().min(0).required(t('plansAdmin.errors.price')),
    priceAnnual: Yup.number().min(0).required(t('plansAdmin.errors.price')),
  })

  return (
    <>
      <PageHeader
        title={t('plansAdmin.title')}
        subtitle={t('plansAdmin.subtitle', { count: activeCount })}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.plans') }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`surface-card flex flex-col rounded-2xl border p-6 ${plan.active ? '' : 'opacity-60'} ${
              plan.popular ? 'ring-1 ring-brand-500' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={plan.accent === 'success' ? 'crown' : plan.accent === 'warning' ? 'gift' : 'star'} size={20} />
                </span>
                <div>
                  <h3 className="font-semibold text-heading">{plan.name}</h3>
                  {plan.popular && <Badge color="brand">{t('plans.mostPopular')}</Badge>}
                </div>
              </div>
              <Badge color={plan.active ? 'success' : 'gray'} dot>
                {plan.active ? t('plansAdmin.active') : t('plansAdmin.archived')}
              </Badge>
            </div>

            <div className="mt-5 space-y-1">
              <p className="text-2xl font-bold text-heading">
                {formatCurrency(plan.priceMonthly, i18n.language)}
                <span className="text-sm font-normal text-muted">{t('plans.perMonth')}</span>
              </p>
              <p className="text-xs text-muted">{t('plansAdmin.annual', { price: formatCurrency(plan.priceAnnual, i18n.language) })}</p>
            </div>

            <ul className="mt-4 flex-1 space-y-2">
              {plan.benefitKeys.slice(0, 4).map((bk) => (
                <li key={bk} className="flex items-start gap-2 text-sm text-body">
                  <IconBase name="check" size={15} strokeWidth={2.5} className="mt-0.5 text-success-500" />
                  {t(`plans.benefits.${bk}`)}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(plan)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="edit" size={15} /> {t('common.edit')}
              </button>
              <button
                type="button"
                onClick={() => {
                  archivePlan(plan.id)
                  notify(plan.active ? t('plansAdmin.archivedToast') : t('plansAdmin.activatedToast'))
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name={plan.active ? 'pause' : 'check'} size={15} />
                {plan.active ? t('plansAdmin.archive') : t('plansAdmin.activate')}
              </button>
            </div>
          </div>
        ))}
      </div>

      <ModalBase open={editing !== null} onClose={() => setEditing(null)} title={t('plansAdmin.editTitle', { name: editing?.name ?? '' })}>
        {editing && (
          <Formik
            initialValues={{ name: editing.name, priceMonthly: editing.priceMonthly, priceAnnual: editing.priceAnnual }}
            validationSchema={schema}
            onSubmit={(values) => {
              updatePlan(editing.id, {
                name: values.name,
                priceMonthly: Number(values.priceMonthly),
                priceAnnual: Number(values.priceAnnual),
              })
              notify(t('plansAdmin.savedToast'))
              setEditing(null)
            }}
          >
            <Form className="space-y-5">
              <TextField name="name" label={t('plansAdmin.fields.name')} />
              <div className="grid grid-cols-2 gap-4">
                <TextField name="priceMonthly" type="number" step="0.01" label={t('plansAdmin.fields.priceMonthly')} />
                <TextField name="priceAnnual" type="number" step="0.01" label={t('plansAdmin.fields.priceAnnual')} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
                  {t('common.save')}
                </button>
              </div>
            </Form>
          </Formik>
        )}
      </ModalBase>
    </>
  )
}
