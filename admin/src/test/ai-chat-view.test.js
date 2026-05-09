import { describe, expect, it, beforeEach, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ChatView from '@/views/ai/chat/ChatView.vue'

const { listMock, getModelsMock, chatWithProviderMock, errorMock, warningMock } = vi.hoisted(() => ({
  listMock: vi.fn(),
  getModelsMock: vi.fn(),
  chatWithProviderMock: vi.fn(),
  errorMock: vi.fn(),
  warningMock: vi.fn(),
}))

vi.mock('@/api/ai/credential', () => ({
  credentialApi: {
    list: (...args) => listMock(...args),
    getModels: (...args) => getModelsMock(...args),
  },
}))

vi.mock('@/api/ai/chat', () => ({
  chatWithProvider: (...args) => chatWithProviderMock(...args),
}))

vi.mock('@/lib/ai/api', () => ({
  parseErrorMessage: () => 'chat failed',
}))

vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      error: errorMock,
      warning: warningMock,
    },
  }
})

const ElSelectStub = {
  props: ['modelValue'],
  emits: ['update:modelValue', 'change'],
  template: `
    <select
      :value="modelValue"
      @change="$emit('update:modelValue', $event.target.value); $emit('change', $event.target.value)"
    >
      <slot />
    </select>
  `,
}

const ElOptionStub = {
  props: ['label', 'value'],
  template: '<option :value="value">{{ label }}</option>',
}

const ElInputStub = {
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `
    <textarea
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  `,
}

const ElButtonStub = {
  props: ['loading'],
  template: '<button :disabled="loading" @click="$emit(\'click\')"><slot /></button>',
}

describe('ChatView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads the first available credential and sends a chat message successfully', async () => {
    listMock.mockResolvedValueOnce({
      data: [
        { id: 'cred-1', name: 'DeepSeek 默认配置', providerLabel: 'OpenAI Compatible', hasApiKey: true },
        { id: 'cred-2', name: 'Disabled', providerLabel: 'OpenAI', hasApiKey: false },
      ],
    })
    getModelsMock.mockResolvedValueOnce({
      data: [
        { id: 'm-1', credentialId: 'cred-1', name: 'deepseek-ai/DeepSeek-V3' },
      ],
    })
    chatWithProviderMock.mockResolvedValueOnce({
      data: {
        content: '这里是 AI 回复',
        usage: { totalTokens: 128 },
        latency: 320,
      },
    })

    const wrapper = mount(ChatView, {
      attachTo: document.body,
      global: {
        stubs: {
          'el-select': ElSelectStub,
          'el-option': ElOptionStub,
          'el-input': ElInputStub,
          'el-button': ElButtonStub,
          'el-card': { template: '<div><slot /></div>' },
        },
      },
    })

    await flushPromises()

    await wrapper.find('textarea').setValue('帮我总结一下今天的监控状态')
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(chatWithProviderMock).toHaveBeenCalledWith({
      credentialId: 'cred-1',
      model: 'deepseek-ai/DeepSeek-V3',
      messages: [
        {
          role: 'user',
          content: '帮我总结一下今天的监控状态',
        },
      ],
    })
    expect(wrapper.text()).toContain('用户')
    expect(wrapper.text()).toContain('助手')
    expect(wrapper.text()).toContain('这里是 AI 回复')
    expect(wrapper.text()).toContain('tokens: 128 | 320ms')
  })
})
