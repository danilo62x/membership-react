import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: number
  name: string
  email: string
  /** the operator's role inside the membership admin */
  role: string
}

/** Demo admin shown on the login screen. Any non-empty email/password works. */
export const DEMO_CREDENTIALS = { email: 'admin@membros.com', password: 'demo123' }

interface AuthState {
  user: User | null
  isAuthenticated: () => boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  updateProfile: (patch: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated() {
        return get().user !== null
      },
      // Mock auth: any non-empty email/password logs in.
      async login(email, password) {
        await new Promise((r) => setTimeout(r, 500))
        if (!email || !password) return false
        const isDemo = email === DEMO_CREDENTIALS.email
        const raw = email.split('@')[0].replace(/[._-]/g, ' ') || 'Admin'
        const name = isDemo ? 'Admin Membros' : raw.charAt(0).toUpperCase() + raw.slice(1)
        set({ user: { id: 1, name, email, role: 'Administrador' } })
        return true
      },
      async register(name, email, password) {
        await new Promise((r) => setTimeout(r, 500))
        if (!name || !email || !password) return false
        set({ user: { id: 1, name, email, role: 'Administrador' } })
        return true
      },
      logout() {
        set({ user: null })
      },
      updateProfile(patch) {
        const user = get().user
        if (!user) return
        set({ user: { ...user, ...patch } })
      },
    }),
    { name: 'mb-auth', partialize: (s) => ({ user: s.user }) }
  )
)
