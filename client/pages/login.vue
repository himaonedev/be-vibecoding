<template>
  <div class="max-w-md mx-auto mt-12 bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-xl">
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Mock Auth Login</h1>
      <p class="text-slate-400">Select a role to simulate authentication state for the frontend interface.</p>
    </div>

    <div class="space-y-4">
      <button 
        v-for="role in roles" 
        :key="role"
        @click="login(role)"
        class="w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-between group border"
        :class="[
          authStore.user?.role === role 
            ? 'bg-violet-600 border-violet-500 text-white' 
            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-violet-500 hover:text-white'
        ]"
      >
        <span>Login as {{ role }}</span>
        <svg v-if="authStore.user?.role === role" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useRouter } from 'vue-router'

type Role = 'ADMIN' | 'EDITOR' | 'USER' | 'GUEST'

const authStore = useAuthStore()
const router = useRouter()
const roles: Role[] = ['ADMIN', 'EDITOR', 'USER', 'GUEST']

const login = (role: Role) => {
  authStore.loginAs(role)
  if (role !== 'GUEST') {
    router.push('/')
  }
}
</script>
