import { defineStore } from 'pinia'

type Role = 'ADMIN' | 'EDITOR' | 'USER' | 'GUEST'

interface User {
  id: number
  email: string
  role: Role
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    isAuthenticated: false,
  }),
  actions: {
    // Mock login to switch roles for testing
    loginAs(role: Role) {
      if (role === 'GUEST') {
        this.logout()
        return
      }
      this.user = {
        id: 1,
        email: `${role.toLowerCase()}@example.com`,
        role
      }
      this.isAuthenticated = true
    },
    logout() {
      this.user = null
      this.isAuthenticated = false
    }
  }
})
