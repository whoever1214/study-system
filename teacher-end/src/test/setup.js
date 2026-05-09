import { config } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'
import { __teacherApiTestUtils } from '../services/api.js'

Object.defineProperty(window, 'scrollTo', {
  value: () => {},
  writable: true,
})

config.global.stubs = {
  transition: false,
  teleport: true,
}

beforeEach(() => {
  __teacherApiTestUtils.clearTeacherToken()
  vi.restoreAllMocks()
})

afterEach(() => {
  __teacherApiTestUtils.clearTeacherToken()
})
