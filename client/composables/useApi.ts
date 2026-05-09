import type { UseFetchOptions } from 'nuxt/app'
import { useAuthStore } from '~/stores/auth'

export const useApi = <T>(url: string | (() => string), options: UseFetchOptions<T> = {}) => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  const defaults: UseFetchOptions<T> = {
    baseURL: config.public.apiBaseUrl as string,
    // Add auth headers if needed in the future:
    /* onRequest({ options }) {
         if (authStore.isAuthenticated) {
           options.headers = options.headers || {}
           // @ts-ignore
           options.headers.Authorization = `Bearer ${authStore.token}`
         }
       }
    */
  }

  return useFetch(url, { ...defaults, ...options })
}
