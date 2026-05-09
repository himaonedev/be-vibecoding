import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  // Protect route if user is a guest (not authenticated)
  if (!authStore.isAuthenticated || authStore.user?.role === 'GUEST') {
    return navigateTo('/login')
  }
})
