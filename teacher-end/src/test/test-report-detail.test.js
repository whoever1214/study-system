import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TestReport from '../views/TestReport.vue'
import ExamReportDetail from '../views/ExamReportDetail.vue'

const {
  routerPushMock,
  routeQueryMock,
  fetchExamFiltersMock,
  fetchExamListMock,
  fetchExamReportMock,
} = vi.hoisted(() => ({
  routerPushMock: vi.fn(),
  routeQueryMock: { testId: '5' },
  fetchExamFiltersMock: vi.fn(),
  fetchExamListMock: vi.fn(),
  fetchExamReportMock: vi.fn(),
}))

vi.mock('vue-router', async () => {
  const actual = await vi.importActual('vue-router')
  return {
    ...actual,
    useRouter: () => ({
      push: routerPushMock,
    }),
    useRoute: () => ({
      query: routeQueryMock,
    }),
  }
})

vi.mock('../services/api.js', () => ({
  fetchExamFilters: (...args) => fetchExamFiltersMock(...args),
  fetchExamList: (...args) => fetchExamListMock(...args),
  fetchExamReport: (...args) => fetchExamReportMock(...args),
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
        template: '<div data-testid="filter-bar">{{ filters?.length ?? 0 }}</div>',
      },
      DataCard: {
        template: '<div data-testid="data-card"><slot /></div>',
      },
      RouterLink: {
        props: ['to'],
        template: '<a :href="typeof to === \'string\' ? to : to?.path || \'#\'"><slot /></a>',
      },
    },
  },
}

describe('Test report flow', () => {
  beforeEach(() => {
    routerPushMock.mockReset()
    fetchExamFiltersMock.mockReset()
    fetchExamListMock.mockReset()
    fetchExamReportMock.mockReset()
    routeQueryMock.testId = '5'
  })

  it('loads exam list and pushes the expected detail route when opening a report', async () => {
    fetchExamFiltersMock.mockResolvedValue({
      academicYears: ['2025-2026'],
      semesters: ['第一学期'],
      grades: ['高三'],
      classes: ['高三(1)班'],
      subjects: ['数学'],
      reportTypes: ['全部', '期末'],
    })
    fetchExamListMock.mockResolvedValue({
      list: [
        {
          id: 5,
          category: '期末',
          name: '期末考试',
          examTime: '2025-01-18',
          generateTime: '2025-01-19',
          class: '高三(1)班',
          subject: '数学',
          status: '已完成',
        },
      ],
    })

    const wrapper = mount(TestReport, globalMountOptions)
    await flushPromises()

    expect(fetchExamFiltersMock).toHaveBeenCalledTimes(1)
    expect(fetchExamListMock).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('期末考试')

    const reportButton = wrapper.findAll('button').find((button) => button.text().includes('查看报告'))
    expect(reportButton).toBeTruthy()

    await reportButton.trigger('click')

    expect(routerPushMock).toHaveBeenCalledWith({
      path: '/exam-report-detail',
      query: {
        testId: 5,
        subject: '数学',
        class: '高三(1)班',
      },
    })
  })

  it('renders detail page with report info resolved from real report API', async () => {
    fetchExamReportMock.mockResolvedValue({
      id: 5,
      name: '期末考试',
      examTime: '2025-01-18',
      class: '高三(1)班',
      subject: '数学',
      status: '已完成',
      detail: {
        classStats: {
          total: 48,
          avgScore: 81.5,
          maxScore: 97,
          minScore: 56,
          excellentRate: 33,
          passRate: 89,
        },
        weakPoints: [
          { name: '导数应用', wrongCount: 12, errorRate: 25 },
        ],
        questions: [
          { no: 1, type: '选择题', topic: '集合', accuracy: 92 },
          { no: 2, type: '填空题', topic: '函数', accuracy: 78 },
        ],
      },
    })

    const wrapper = mount(ExamReportDetail, globalMountOptions)
    await flushPromises()

    expect(fetchExamReportMock).toHaveBeenCalledWith('5')
    expect(wrapper.text()).toContain('期末考试')
    expect(wrapper.text()).toContain('考试概览')
    expect(wrapper.text()).toContain('单题分析')
    expect(wrapper.text()).toContain('48')

    const singleTabButton = wrapper.findAll('button').find((button) => button.text().includes('单题分析'))
    expect(singleTabButton).toBeTruthy()
    await singleTabButton.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('第1题')
  })
})
