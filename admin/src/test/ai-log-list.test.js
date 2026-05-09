import { describe, expect, it, beforeEach, vi } from 'vitest'
import { flushPromises, shallowMount } from '@vue/test-utils'
import LogList from '@/views/ai/log/LogList.vue'

const { listMock, getAiLogListMock, errorMock } = vi.hoisted(() => ({
  listMock: vi.fn(),
  getAiLogListMock: vi.fn(),
  errorMock: vi.fn(),
}))

vi.mock('@/api/ai/credential', () => ({
  credentialApi: {
    list: (...args) => listMock(...args),
  },
}))

vi.mock('@/api/ai/log', () => ({
  getAiLogList: (...args) => getAiLogListMock(...args),
}))

vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      error: errorMock,
    },
  }
})

describe('LogList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows an error and still loads logs when credential list loading fails', async () => {
    listMock.mockRejectedValueOnce(new Error('credential list failed'))
    getAiLogListMock.mockResolvedValueOnce({
      data: {
        list: [],
      },
    })

    shallowMount(LogList, {
      global: {
        directives: {
          loading: () => {},
        },
        stubs: {
          SearchFilter: {
            template: '<div><slot /></div>',
          },
          StatusTag: true,
          'el-form-item': { template: '<div><slot /></div>' },
          'el-select': { template: '<div><slot /></div>' },
          'el-option': true,
          'el-input': { template: '<input />' },
          'el-table': { template: '<div />' },
          'el-table-column': true,
        },
      },
    })

    await flushPromises()

    expect(errorMock).toHaveBeenCalledWith('加载配置失败')
    expect(getAiLogListMock).toHaveBeenCalledTimes(1)
  })
})
