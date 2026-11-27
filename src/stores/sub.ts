import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CONTENT, INVOICES, PLANS, SUBSCRIBERS, SUBSCRIPTIONS, planMrr } from '@/data/mock'
import {
  EMPTY_INVOICE_FILTERS,
  EMPTY_SUBSCRIBER_FILTERS,
  type InvoiceFilters,
  type SubscriberFilters,
} from '@/data/query'
import type {
  ContentItem,
  Invoice,
  Plan,
  PlanTier,
  Subscriber,
  SubscriberStatus,
  Subscription,
} from '@/data/types'

interface SubState {
  plans: Plan[]
  subscribers: Subscriber[]
  subscriptions: Subscription[]
  invoices: Invoice[]
  content: ContentItem[]

  /** persisted UI filters */
  subscriberFilters: SubscriberFilters
  invoiceFilters: InvoiceFilters

  // ---- plans ----
  addPlan: (plan: Omit<Plan, 'active'>) => void
  updatePlan: (id: PlanTier, patch: Partial<Plan>) => void
  archivePlan: (id: PlanTier) => void

  // ---- subscribers / subscriptions ----
  setSubscriberStatus: (id: string, status: SubscriberStatus) => void

  // ---- invoices ----
  retryInvoice: (id: string) => void

  // ---- content ----
  addContent: (item: Omit<ContentItem, 'id'>) => ContentItem
  toggleContentPublished: (id: string) => void

  // ---- filters ----
  setSubscriberFilters: (patch: Partial<SubscriberFilters>) => void
  resetSubscriberFilters: () => void
  setInvoiceFilters: (patch: Partial<InvoiceFilters>) => void
  resetInvoiceFilters: () => void

  reset: () => void
}

let seq = 0
const nextId = (p: string) => `${p}-${Date.now()}-${++seq}`

/** Keep a subscription's MRR consistent with its subscriber's plan/cycle/status. */
function syncSubscription(sub: Subscriber, prev?: Subscription): Subscription {
  return {
    id: prev?.id ?? `subscription-${sub.id}`,
    subscriberId: sub.id,
    plan: sub.plan,
    cycle: sub.cycle,
    status: sub.status,
    mrr: sub.status === 'ativo' ? planMrr(sub.plan, sub.cycle) : 0,
    renewsAt: sub.nextCharge,
  }
}

export const useSubStore = create<SubState>()(
  persist(
    (set, get) => ({
      plans: PLANS,
      subscribers: SUBSCRIBERS,
      subscriptions: SUBSCRIPTIONS,
      invoices: INVOICES,
      content: CONTENT,
      subscriberFilters: EMPTY_SUBSCRIBER_FILTERS,
      invoiceFilters: EMPTY_INVOICE_FILTERS,

      addPlan(plan) {
        if (get().plans.some((p) => p.id === plan.id)) {
          get().updatePlan(plan.id, plan)
          return
        }
        set({ plans: [...get().plans, { ...plan, active: true }] })
      },

      updatePlan(id, patch) {
        set({ plans: get().plans.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },

      archivePlan(id) {
        set({ plans: get().plans.map((p) => (p.id === id ? { ...p, active: !p.active } : p)) })
      },

      setSubscriberStatus(id, status) {
        const subscribers = get().subscribers.map((s) => (s.id === id ? { ...s, status } : s))
        const target = subscribers.find((s) => s.id === id)
        const subscriptions = get().subscriptions.map((sub) =>
          sub.subscriberId === id && target ? syncSubscription(target, sub) : sub
        )
        set({ subscribers, subscriptions })
      },

      retryInvoice(id) {
        set({
          invoices: get().invoices.map((inv) =>
            inv.id === id && inv.status !== 'paga' ? { ...inv, status: 'paga' } : inv
          ),
        })
        // a successful retry reactivates a past-due subscriber
        const inv = get().invoices.find((i) => i.id === id)
        if (inv) {
          const sub = get().subscribers.find((s) => s.id === inv.subscriberId)
          if (sub && sub.status === 'inadimplente') get().setSubscriberStatus(sub.id, 'ativo')
        }
      },

      addContent(item) {
        const content: ContentItem = { ...item, id: nextId('c') }
        set({ content: [content, ...get().content] })
        return content
      },

      toggleContentPublished(id) {
        set({
          content: get().content.map((c) => (c.id === id ? { ...c, published: !c.published } : c)),
        })
      },

      setSubscriberFilters(patch) {
        set({ subscriberFilters: { ...get().subscriberFilters, ...patch } })
      },
      resetSubscriberFilters() {
        set({ subscriberFilters: EMPTY_SUBSCRIBER_FILTERS })
      },
      setInvoiceFilters(patch) {
        set({ invoiceFilters: { ...get().invoiceFilters, ...patch } })
      },
      resetInvoiceFilters() {
        set({ invoiceFilters: EMPTY_INVOICE_FILTERS })
      },

      reset() {
        set({
          plans: PLANS,
          subscribers: SUBSCRIBERS,
          subscriptions: SUBSCRIPTIONS,
          invoices: INVOICES,
          content: CONTENT,
          subscriberFilters: EMPTY_SUBSCRIBER_FILTERS,
          invoiceFilters: EMPTY_INVOICE_FILTERS,
        })
      },
    }),
    {
      name: 'mb-sub',
      partialize: (s) => ({
        plans: s.plans,
        subscribers: s.subscribers,
        subscriptions: s.subscriptions,
        invoices: s.invoices,
        content: s.content,
        // persist filters per SPEC
        subscriberFilters: s.subscriberFilters,
        invoiceFilters: s.invoiceFilters,
      }),
    }
  )
)
