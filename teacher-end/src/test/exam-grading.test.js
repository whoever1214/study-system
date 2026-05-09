import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ExamGrading from '../views/ExamGrading.vue'

const { fetchExamGradingMock } = vi.hoisted(() => ({
  fetchExamGradingMock: vi.fn(),
}))

vi.mock('../services/api.js', () => ({
  fetchExamGrading: (...args) => fetchExamGradingMock(...args),
}))

const globalMountOptions = {
  global: {
    stubs: {
      AppNavBar: {
        template: '<div data-testid="app-nav-bar"></div>',
      },
      StatusBadge: {
        template: '<div data-testid="status-badge"><slot /></div>',
      },
      DataCard: {
        template: '<div data-testid="data-card"><slot /></div>',
      },
      SecondaryNav: {
        props: ['items', 'modelValue'],
        emits: ['update:modelValue'],
        template: `
          <div data-testid="secondary-nav">
            <button
              v-for="item in items"
              :key="item.value"
              @click="$emit('update:modelValue', item.value)"
            >
              {{ item.label }} {{ item.count }}
            </button>
          </div>
        `,
      },
    },
  },
}

describe('ExamGrading', () => {
  beforeEach(() => {
    fetchExamGradingMock.mockReset()
  })

  it('loads pending exams on mount and completed exams after switching tabs', async () => {
    fetchExamGradingMock.mockImplementation(async (type) => {
      if (type === 'completed') {
        return [
          {
            id: 2,
            name: '期末考试',
            examTime: '2026-01-15 08:00',
            subject: '数学',
            class: '高三(1)班',
            totalCount: 50,
            submitCount: 50,
            status: '已结束',
          },
        ]
      }

      return [
        {
          id: 1,
          name: '第一周数学测验',
          examTime: '2026-03-01 08:00',
          subject: '数学',
          class: '高三(1)班',
          totalCount: 50,
          submitCount: 24,
          status: '阅卷进行中',
        },
      ]
    })

    const wrapper = mount(ExamGrading, globalMountOptions)
    await flushPromises()

    expect(fetchExamGradingMock).toHaveBeenCalledWith('pending')
    expect(wrapper.text()).toContain('第一周数学测验')
    expect(wrapper.text()).toContain('24/50')

    const completedTab = wrapper.findAll('button').find((button) => button.text().includes('已结束'))
    expect(completedTab).toBeTruthy()
    await completedTab.trigger('click')
    await flushPromises()

    expect(fetchExamGradingMock).toHaveBeenCalledWith('completed')
    expect(wrapper.text()).toContain('期末考试')
    expect(wrapper.text()).toContain('50/50')
    expect(wrapper.text()).not.toContain('第一周数学测验')
  })
})
