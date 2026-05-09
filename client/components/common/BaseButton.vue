<template>
  <button 
    :type="type" 
    class="inline-flex items-center justify-center px-4 py-2 font-medium transition-all duration-200 rounded-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none"
    :class="[
      variant === 'primary' ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/30' : '',
      variant === 'secondary' ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700' : '',
      variant === 'danger' ? 'bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/30' : '',
      block ? 'w-full' : ''
    ]"
    :disabled="loading || disabled"
  >
    <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <slot />
  </button>
</template>

<script setup lang="ts">
interface Props {
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'danger'
  block?: boolean
  loading?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  type: 'button',
  variant: 'primary',
  block: false,
  loading: false,
  disabled: false
})
</script>
