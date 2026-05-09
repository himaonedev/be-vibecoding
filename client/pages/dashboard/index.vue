<template>
  <div class="max-w-6xl mx-auto mt-8">
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-3xl font-bold text-white">Admin Dashboard</h1>
      <BaseButton @click="createNewPost" variant="primary">
        + Create Post
      </BaseButton>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <!-- Sidebar / Nav -->
      <div class="md:col-span-1 space-y-4">
        <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <h2 class="text-lg font-semibold mb-4 text-violet-300 border-b border-slate-700 pb-2">Management</h2>
          <ul class="space-y-2">
            <li>
              <a href="#" class="block px-3 py-2 rounded bg-violet-600/20 text-violet-300 border border-violet-500/30">
                Posts
              </a>
            </li>
            <li>
              <a href="#" class="block px-3 py-2 rounded hover:bg-slate-700 text-slate-400 transition-colors">
                Users
              </a>
            </li>
            <li>
              <a href="#" class="block px-3 py-2 rounded hover:bg-slate-700 text-slate-400 transition-colors">
                Settings
              </a>
            </li>
          </ul>
        </div>
        
        <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <h2 class="text-lg font-semibold mb-2 text-slate-200">Current Role</h2>
          <div class="flex items-center gap-2 text-sm">
            <span class="w-2 h-2 rounded-full bg-green-500"></span>
            <span class="font-mono text-slate-300">{{ authStore.user?.role }}</span>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="md:col-span-2">
        <div class="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <div class="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
            <h2 class="text-xl font-bold text-white">All Posts</h2>
            <div class="text-sm text-slate-400">Showing recent items</div>
          </div>
          
          <div v-if="pending" class="p-8 text-center text-slate-400 animate-pulse">
            Loading data from backend...
          </div>
          
          <div v-else-if="error" class="p-8 text-center text-red-400">
            Error loading dashboard data.
          </div>
          
          <table v-else-if="posts.length > 0" class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-900/50 border-b border-slate-700 text-slate-400 text-sm">
                <th class="p-4 font-medium">Title</th>
                <th class="p-4 font-medium">Author</th>
                <th class="p-4 font-medium">Date</th>
                <th class="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="post in posts" :key="post.id" class="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                <td class="p-4 font-medium text-slate-200 truncate max-w-[200px]">{{ post.title }}</td>
                <td class="p-4 text-slate-400 text-sm">{{ post.author?.email }}</td>
                <td class="p-4 text-slate-400 text-sm">{{ new Date(post.createdAt).toLocaleDateString() }}</td>
                <td class="p-4 text-right">
                  <button class="text-violet-400 hover:text-violet-300 mr-3 text-sm font-medium">Edit</button>
                  <button class="text-red-400 hover:text-red-300 text-sm font-medium">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
          
          <div v-else class="p-12 text-center text-slate-400">
            No posts found. 
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useApi } from '~/composables/useApi'
import BaseButton from '~/components/common/BaseButton.vue'

// Protect this route
definePageMeta({
  middleware: 'admin'
})

const authStore = useAuthStore()

const { data: response, pending, error } = await useApi('/blog', {
  lazy: true
})

const posts = computed(() => response.value?.data || [])

const createNewPost = () => {
  // Logic to open modal or navigate to create page
  console.log('Create post clicked')
}
</script>
