import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated) {
    return navigateTo('/login')
  }

  // Only allow ADMIN or EDITOR roles
  if (authStore.user?.role !== 'ADMIN' && authStore.user?.role !== 'EDITOR') {
    return navigateTo('/')
  }
})
