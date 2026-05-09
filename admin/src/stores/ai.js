import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAiStore = defineStore('ai', () => {
  const providers = ref([])
  const prompts = ref([])
  const bindings = ref([])

  const setProviders = (data) => {
    providers.value = data
  }

  const setPrompts = (data) => {
    prompts.value = data
  }

  const setBindings = (data) => {
    bindings.value = data
  }

  return {
    providers,
    prompts,
    bindings,
    setProviders,
    setPrompts,
    setBindings
  }
})
