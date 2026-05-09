<template>
  <div class="min-h-screen flex flex-col bg-slate-900 text-slate-50">
    <header class="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
      <div class="container mx-auto px-4 h-16 flex items-center justify-between">
        <NuxtLink to="/" class="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
          VibeBlog
        </NuxtLink>
        <nav class="flex items-center gap-6">
          <NuxtLink to="/" class="hover:text-violet-400 transition-colors">Feed</NuxtLink>
          <template v-if="authStore.isAuthenticated">
            <span class="text-sm px-3 py-1 bg-slate-800 rounded-full border border-slate-700 text-violet-300">
              Role: {{ authStore.user?.role }}
            </span>
            <button @click="authStore.logout()" class="hover:text-red-400 transition-colors">
              Logout
            </button>
          </template>
          <NuxtLink v-else to="/login" class="bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105">
            Login
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main class="flex-grow container mx-auto px-4 py-8">
      <slot />
    </main>

    <footer class="border-t border-slate-800 py-6 text-center text-slate-400 text-sm">
      &copy; {{ new Date().getFullYear() }} VibeCoding Blog. Secure Backend Integration.
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
const authStore = useAuthStore()
</script>
