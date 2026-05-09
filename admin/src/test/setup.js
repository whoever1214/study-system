import { config } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'
import { clearAuth } from '@/utils/storage'

Object.defineProperty(window, 'scrollTo', {
  value: () => {},
  writable: true,
})

config.global.stubs = {
  transition: false,
  teleport: true,
}

beforeEach(() => {
  clearAuth()
  vi.restoreAllMocks()
})

afterEach(() => {
  clearAuth()
})
