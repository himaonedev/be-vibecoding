<template>
  <div class="mb-4">
    <label v-if="label" :for="id" class="block text-sm font-medium text-slate-300 mb-1">
      {{ label }}
    </label>
    <div class="relative">
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        class="w-full bg-slate-800 border rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-200"
        :class="[
          error 
            ? 'border-red-500 focus:ring-red-500/50' 
            : 'border-slate-700 focus:border-violet-500 focus:ring-violet-500/50'
        ]"
        :placeholder="placeholder"
        :required="required"
      />
    </div>
    <p v-if="error" class="mt-1 text-sm text-red-400">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue'

interface Props {
  modelValue: string | number
  label?: string
  type?: string
  placeholder?: string
  error?: string
  required?: boolean
}

withDefaults(defineProps<Props>(), {
  type: 'text',
  required: false
})

defineEmits(['update:modelValue'])

const id = useId()
</script>
