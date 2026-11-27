import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BillingCycle, PlanTier } from '@/data/types'

interface CheckoutState {
  /** plan the visitor picked on /planos or /assinar (persisted) */
  selectedPlan: PlanTier | null
  cycle: BillingCycle
  /** wizard step on /assinar: 0 plan, 1 data, 2 payment, 3 welcome */
  step: number

  selectPlan: (plan: PlanTier) => void
  setCycle: (cycle: BillingCycle) => void
  setStep: (step: number) => void
  reset: () => void
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      selectedPlan: 'pro',
      cycle: 'monthly',
      step: 0,

      selectPlan(plan) {
        set({ selectedPlan: plan })
      },
      setCycle(cycle) {
        set({ cycle })
      },
      setStep(step) {
        set({ step })
      },
      reset() {
        set({ step: 0 })
      },
    }),
    {
      name: 'mb-checkout',
      // persist the selected plan + cycle per SPEC
      partialize: (s) => ({ selectedPlan: s.selectedPlan, cycle: s.cycle }),
    }
  )
)
