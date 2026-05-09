<template>
  <div class="max-w-4xl mx-auto">
    <div class="text-center py-12">
      <h1 class="text-5xl font-extrabold mb-4 tracking-tight">
        Welcome to <span class="text-violet-400">VibeBlog</span>
      </h1>
      <p class="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
        A secure, high-performance blog platform powered by Nuxt 3 on the frontend and Bun/Express on the backend.
      </p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-center mb-8">
      Failed to load posts. Ensure the backend is running at http://localhost:3000.
    </div>

    <!-- Loading State -->
    <div v-else-if="pending" class="grid gap-6 md:grid-cols-2">
      <div v-for="i in 4" :key="i" class="bg-slate-800/50 rounded-xl p-6 h-48 animate-pulse border border-slate-700">
        <div class="h-4 bg-slate-700 rounded w-1/4 mb-4"></div>
        <div class="h-6 bg-slate-700 rounded w-3/4 mb-4"></div>
        <div class="h-4 bg-slate-700 rounded w-full mb-2"></div>
        <div class="h-4 bg-slate-700 rounded w-5/6"></div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!posts || posts.length === 0" class="text-center py-12 bg-slate-800 rounded-xl border border-slate-700">
      <p class="text-slate-400">No posts found. Login as an Admin or User to create one!</p>
    </div>

    <!-- Posts Grid -->
    <div v-else class="grid gap-6 md:grid-cols-2">
      <PostCard v-for="post in posts" :key="post.id" :post="post" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import PostCard from '~/components/blog/PostCard.vue'

// Fetch from Bun backend
const { data: response, pending, error } = await useApi('/blog', {
  lazy: true // Prevent SSR blocking if backend is down during dev
})

const posts = computed(() => {
  return response.value?.data || []
})
</script>
