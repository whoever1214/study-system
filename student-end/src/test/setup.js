import { config } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'
import { __studentApiTestUtils } from '../services/api.js'

Object.defineProperty(window, 'scrollTo', {
  value: () => {},
  writable: true
})

config.global.stubs = {
  transition: false,
  teleport: true
}

beforeEach(() => {
  __studentApiTestUtils.clearStudentToken()
  vi.restoreAllMocks()
})

afterEach(() => {
  __studentApiTestUtils.clearStudentToken()
})
