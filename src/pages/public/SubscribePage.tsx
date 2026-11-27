import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSubStore } from '@/stores/sub'
import { useCheckoutStore } from '@/stores/checkout'
import { useUiStore } from '@/stores/ui'
import { planById } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import PricingToggle from '@/components/mb/PricingToggle'
import { TextField } from '@/components/ui/FormikField'
import type { PaymentMethod } from '@/data/types'

const STEP_KEYS = ['plan', 'details', 'payment', 'welcome']

export default function SubscribePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('subscribe.pageTitle'))
  const plans = useSubStore((s) => s.plans).filter((p) => p.active)
  const selectedPlan = useCheckoutStore((s) => s.selectedPlan)
  const cycle = useCheckoutStore((s) => s.cycle)
  const setCycle = useCheckoutStore((s) => s.setCycle)
  const selectPlan = useCheckoutStore((s) => s.selectPlan)
  const notify = useUiStore((s) => s.notifySuccess)

  const [step, setStep] = useState(0)
  const [method, setMethod] = useState<PaymentMethod>('credit-card')

  const plan = planById(selectedPlan ?? 'pro')
  const price = cycle === 'annual' ? plan.priceAnnual : plan.priceMonthly

  const detailsSchema = Yup.object({
    name: Yup.string().required(t('subscribe.errors.name')),
    email: Yup.string().email(t('subscribe.errors.emailInvalid')).required(t('subscribe.errors.email')),
    document: Yup.string().required(t('subscribe.errors.document')),
  })

  const Stepper = () => (
    <ol className="mb-10 flex items-center justify-center gap-2 sm:gap-4">
      {STEP_KEYS.map((k, i) => {
        const done = i < step
        const active = i === step
        return (
          <li key={k} className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                  active ? 'bg-brand-500 text-white' : done ? 'bg-success-500 text-white' : 'bg-gray-100 text-muted dark:bg-gray-800'
                }`}
              >
                {done ? <IconBase name="check" size={16} /> : i + 1}
              </span>
              <span className={`hidden text-sm font-medium sm:block ${active ? 'text-heading' : 'text-muted'}`}>
                {t(`subscribe.steps.${k}`)}
              </span>
            </div>
            {i < STEP_KEYS.length - 1 && <span className="h-px w-6 bg-gray-200 dark:bg-gray-700 sm:w-10" />}
          </li>
        )
      })}
    </ol>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-center text-3xl font-bold text-heading">{t('subscribe.heading')}</h1>
      <p className="mt-3 text-center text-muted">{t('subscribe.subheading')}</p>

      <div className="mt-10">
        <Stepper />

        {/* Step 0 — choose plan */}
        {step === 0 && (
          <div className="space-y-6">
            <PricingToggle cycle={cycle} onChange={setCycle} />
            <div className="grid gap-4 sm:grid-cols-3">
              {plans.map((p) => {
                const active = p.id === plan.id
                const p2price = cycle === 'annual' ? p.priceAnnual / 12 : p.priceMonthly
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPlan(p.id)}
                    className={`surface-card rounded-2xl border p-5 text-left transition ${
                      active ? 'border-brand-500 ring-2 ring-brand-500' : 'hover:border-brand-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-heading">{p.name}</h3>
                      {active && <IconBase name="check-circle" size={20} className="text-brand-500" />}
                    </div>
                    <p className="mt-2 text-2xl font-bold text-heading">
                      {formatCurrency(p2price, i18n.language)}
                      <span className="text-sm font-normal text-muted">{t('plans.perMonth')}</span>
                    </p>
                  </button>
                )
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                {t('subscribe.continue')} <IconBase name="arrow-right" size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 1 — details */}
        {step === 1 && (
          <Formik
            initialValues={{ name: '', email: '', document: '' }}
            validationSchema={detailsSchema}
            onSubmit={() => setStep(2)}
          >
            <Form className="mx-auto max-w-lg space-y-5">
              <TextField name="name" label={t('subscribe.fields.name')} placeholder={t('subscribe.fields.namePlaceholder')} />
              <TextField name="email" type="email" label={t('subscribe.fields.email')} placeholder="voce@email.com" />
              <TextField name="document" label={t('subscribe.fields.document')} placeholder="000.000.000-00" />
              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(0)} className="flex h-11 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                  <IconBase name="arrow-left" size={16} /> {t('subscribe.back')}
                </button>
                <button type="submit" className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                  {t('subscribe.continue')} <IconBase name="arrow-right" size={16} />
                </button>
              </div>
            </Form>
          </Formik>
        )}

        {/* Step 2 — payment (mock) */}
        {step === 2 && (
          <Formik
            initialValues={{ cardName: '', cardNumber: '', expiry: '', cvc: '' }}
            onSubmit={() => {
              setStep(3)
              notify(t('subscribe.successToast'))
            }}
          >
            <Form className="mx-auto max-w-lg space-y-5">
              <div className="grid grid-cols-3 gap-2">
                {(['credit-card', 'pix', 'boleto'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition ${
                      method === m ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'border-themed text-body'
                    }`}
                  >
                    <IconBase name={m === 'credit-card' ? 'credit-card' : m === 'pix' ? 'pix' : 'file-invoice'} size={18} />
                    {t(`invoices.methods.${m}`)}
                  </button>
                ))}
              </div>

              {method === 'credit-card' && (
                <>
                  <TextField name="cardName" label={t('subscribe.fields.cardName')} placeholder={t('subscribe.fields.cardName')} />
                  <TextField name="cardNumber" label={t('subscribe.fields.cardNumber')} placeholder="0000 0000 0000 0000" />
                  <div className="grid grid-cols-2 gap-4">
                    <TextField name="expiry" label={t('subscribe.fields.expiry')} placeholder="MM/AA" />
                    <TextField name="cvc" label={t('subscribe.fields.cvc')} placeholder="123" />
                  </div>
                </>
              )}
              {method === 'pix' && (
                <div className="rounded-xl border border-dashed border-themed p-6 text-center text-sm text-muted">
                  <IconBase name="qr" size={40} className="mx-auto text-brand-500" />
                  <p className="mt-3">{t('subscribe.pixHint')}</p>
                </div>
              )}
              {method === 'boleto' && (
                <div className="rounded-xl border border-dashed border-themed p-6 text-center text-sm text-muted">
                  <IconBase name="file-invoice" size={40} className="mx-auto text-brand-500" />
                  <p className="mt-3">{t('subscribe.boletoHint')}</p>
                </div>
              )}

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="flex h-11 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                  <IconBase name="arrow-left" size={16} /> {t('subscribe.back')}
                </button>
                <button type="submit" className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                  {t('subscribe.confirm', { amount: formatCurrency(price, i18n.language) })}
                </button>
              </div>
            </Form>
          </Formik>
        )}

        {/* Step 3 — welcome */}
        {step === 3 && (
          <div className="mx-auto max-w-md text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
              <IconBase name="check-circle" size={36} />
            </span>
            <h2 className="mt-6 text-2xl font-bold text-heading">{t('subscribe.welcomeTitle')}</h2>
            <p className="mt-2 text-muted">{t('subscribe.welcomeDesc', { plan: plan.name })}</p>
            <div className="surface-card mt-6 rounded-xl border p-4 text-left text-sm">
              <div className="flex items-center justify-between"><span className="text-muted">{t('subscribe.summary.plan')}</span><span className="font-medium text-heading">{plan.name}</span></div>
              <div className="mt-2 flex items-center justify-between"><span className="text-muted">{t('subscribe.summary.cycle')}</span><span className="font-medium text-heading">{t(`plans.cycles.${cycle}`)}</span></div>
              <div className="mt-2 flex items-center justify-between"><span className="text-muted">{t('subscribe.summary.total')}</span><span className="font-bold text-heading">{formatCurrency(price, i18n.language)}</span></div>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link to="/conteudo" className="flex h-11 items-center justify-center rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('subscribe.exploreContent')}
              </Link>
              <Link to="/" className="flex h-11 items-center justify-center rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('subscribe.backHome')}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
