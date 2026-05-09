<template>
  <div class="max-w-3xl mx-auto py-8">
    <!-- Back Button -->
    <NuxtLink to="/" class="inline-flex items-center text-violet-400 hover:text-violet-300 transition-colors mb-8 font-medium">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" />
      </svg>
      Back to Feed
    </NuxtLink>

    <!-- Error State -->
    <div v-if="error" class="bg-red-500/10 border border-red-500/50 text-red-400 p-6 rounded-xl text-center">
      Failed to load post. It may have been deleted or doesn't exist.
    </div>

    <!-- Loading State -->
    <div v-else-if="pending" class="animate-pulse">
      <div class="h-10 bg-slate-800 rounded w-3/4 mb-6"></div>
      <div class="flex items-center mb-8">
        <div class="w-10 h-10 rounded-full bg-slate-800 mr-4"></div>
        <div>
          <div class="h-4 bg-slate-800 rounded w-24 mb-2"></div>
          <div class="h-3 bg-slate-800 rounded w-32"></div>
        </div>
      </div>
      <div class="space-y-4">
        <div class="h-4 bg-slate-800 rounded w-full"></div>
        <div class="h-4 bg-slate-800 rounded w-full"></div>
        <div class="h-4 bg-slate-800 rounded w-5/6"></div>
      </div>
    </div>

    <!-- Post Content -->
    <article v-else-if="post" class="bg-slate-800 border border-slate-700 rounded-2xl p-8 md:p-12 shadow-xl">
      <header class="mb-10">
        <h1 class="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
          {{ post.title }}
        </h1>
        
        <div class="flex items-center justify-between border-b border-slate-700 pb-6">
          <div class="flex items-center">
            <div class="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-lg mr-4">
              {{ post.author?.email?.substring(0,2).toUpperCase() || 'U' }}
            </div>
            <div>
              <p class="font-medium text-slate-200">{{ post.author?.email || 'Unknown User' }}</p>
              <p class="text-sm text-slate-500">{{ formattedDate }}</p>
            </div>
          </div>
          
          <div class="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-700">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd" />
            </svg>
            <span class="font-medium">{{ post.likesCount || 0 }}</span>
          </div>
        </div>
      </header>

      <!-- Safe HTML Rendering -->
      <div 
        class="prose prose-invert prose-violet max-w-none text-slate-300 leading-relaxed"
        v-html="sanitizedContent"
      ></div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useApi } from '~/composables/useApi'
import { computed } from 'vue'
import DOMPurify from 'dompurify'

const route = useRoute()
const id = route.params.id

// Fetch individual post from backend
const { data: response, pending, error } = await useApi(`/blog/${id}`, {
  lazy: true
})

const post = computed(() => response.value?.data || null)

const formattedDate = computed(() => {
  if (!post.value?.createdAt) return ''
  return new Date(post.value.createdAt).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

const sanitizedContent = computed(() => {
  if (!post.value?.content) return ''
  if (import.meta.client) {
    return DOMPurify.sanitize(post.value.content)
  }
  return post.value.content
})
</script>
