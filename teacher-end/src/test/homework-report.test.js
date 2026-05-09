import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import HomeworkReport from '../views/HomeworkReport.vue'

const {
  fetchHomeworkReportsMock,
  fetchExamFiltersMock,
} = vi.hoisted(() => ({
  fetchHomeworkReportsMock: vi.fn(),
  fetchExamFiltersMock: vi.fn(),
}))

vi.mock('../services/api.js', () => ({
  fetchHomeworkReports: (...args) => fetchHomeworkReportsMock(...args),
  fetchExamFilters: (...args) => fetchExamFiltersMock(...args),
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
      FilterBar: {
        props: ['filters'],
        emits: ['change'],
        template: '<div data-testid="filter-bar">{{ filters?.length ?? 0 }}</div>',
      },
      DataCard: {
        template: '<div data-testid="data-card"><slot /></div>',
      },
    },
  },
}

describe('HomeworkReport', () => {
  beforeEach(() => {
    fetchHomeworkReportsMock.mockReset()
    fetchExamFiltersMock.mockReset()
  })

  it('loads all homework reports on mount and reloads generated reports after switching tabs', async () => {
    fetchExamFiltersMock.mockResolvedValue({
      academicYears: ['2025-2026'],
      semesters: ['第一学期'],
      grades: ['高三'],
    })
    fetchHomeworkReportsMock.mockImplementation(async (params) => {
      if (params.generatedOnly) {
        return {
          list: [
            {
              id: 2,
              name: '校本作业 - 数列专题',
              grade: '高三',
              creator: '李老师',
              publishTime: '2026-03-08 14:00',
              subject: '数学',
              status: '已生成报告',
            },
          ],
          total: 1,
        }
      }

      return {
        list: [
          {
            id: 1,
            name: '课后作业 - 三角函数',
            grade: '高三',
            creator: '张老师',
            publishTime: '2026-03-10 10:00',
            subject: '数学',
            status: '已结束',
          },
          {
            id: 2,
            name: '校本作业 - 数列专题',
            grade: '高三',
            creator: '李老师',
            publishTime: '2026-03-08 14:00',
            subject: '数学',
            status: '已生成报告',
          },
        ],
        total: 2,
      }
    })

    const wrapper = mount(HomeworkReport, globalMountOptions)
    await flushPromises()

    expect(fetchExamFiltersMock).toHaveBeenCalledTimes(1)
    expect(fetchHomeworkReportsMock).toHaveBeenCalledWith({
      academicYear: '2025-2026',
      semester: '第一学期',
      grade: '高三',
      generatedOnly: false,
    })
    expect(wrapper.text()).toContain('课后作业 - 三角函数')
    expect(wrapper.text()).toContain('校本作业 - 数列专题')

    const generatedTab = wrapper.findAll('button').find((button) => button.text().includes('已生成报告'))
    expect(generatedTab).toBeTruthy()
    await generatedTab.trigger('click')
    await flushPromises()

    expect(fetchHomeworkReportsMock).toHaveBeenLastCalledWith({
      academicYear: '2025-2026',
      semester: '第一学期',
      grade: '高三',
      generatedOnly: true,
    })
    expect(wrapper.text()).toContain('校本作业 - 数列专题')
    expect(wrapper.text()).not.toContain('课后作业 - 三角函数')
  })
})
