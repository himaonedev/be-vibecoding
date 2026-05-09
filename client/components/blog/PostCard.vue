<template>
  <div class="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-violet-500/50 transition-colors group cursor-pointer flex flex-col h-full" @click="navigateToPost">
    <div class="flex justify-between items-start mb-4">
      <span class="text-xs font-semibold text-violet-400 bg-violet-400/10 px-2 py-1 rounded">
        Post
      </span>
      <span class="text-slate-500 text-sm">{{ formattedDate }}</span>
    </div>
    
    <h2 class="text-xl font-bold mb-2 group-hover:text-violet-300 transition-colors line-clamp-2">
      {{ post.title }}
    </h2>
    
    <div 
      class="text-slate-400 mb-4 line-clamp-3 text-sm flex-grow"
      v-html="sanitizedContent"
    ></div>
    
    <div class="flex items-center justify-between mt-auto pt-4 border-t border-slate-700/50">
      <div class="flex items-center text-sm font-medium text-slate-300">
        <div class="w-8 h-8 rounded-full bg-slate-600 mr-3 flex items-center justify-center text-xs">
          {{ authorInitials }}
        </div>
        <span class="truncate max-w-[120px]">{{ post.author?.email || 'Unknown' }}</span>
      </div>
      <div class="flex items-center gap-3 text-slate-400 text-sm">
        <span class="flex items-center gap-1 hover:text-red-400 transition-colors" @click.stop="toggleLike">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
          </svg>
          {{ post.likesCount || 0 }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import DOMPurify from 'dompurify'

interface Post {
  id: number
  title: string
  content: string
  createdAt: string
  authorId: number
  likesCount?: number
  author?: {
    email: string
  }
}

const props = defineProps<{
  post: Post
}>()

const router = useRouter()

const formattedDate = computed(() => {
  return new Date(props.post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
})

const authorInitials = computed(() => {
  if (!props.post.author?.email) return 'U'
  return props.post.author.email.substring(0, 2).toUpperCase()
})

const sanitizedContent = computed(() => {
  // Use DOMPurify in browser environment
  if (import.meta.client) {
    return DOMPurify.sanitize(props.post.content, { ALLOWED_TAGS: [] })
  }
  // Server-side simple strip
  return props.post.content.replace(/<[^>]*>?/gm, '')
})

const navigateToPost = () => {
  router.push(`/post/${props.post.id}`)
}

const toggleLike = () => {
  // Emit event or call API
  console.log('Toggle like for post', props.post.id)
}
</script>
