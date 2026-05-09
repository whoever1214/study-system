import { describe, expect, it, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TeachingMonitor from '../views/TeachingMonitor.vue'

const {
  fetchExamFiltersMock,
  fetchClassActivityMock,
  fetchPracticeListMock,
  fetchPracticeDetailMock,
  fetchPracticeMonthlyMock,
  fetchSchoolPaperListMock,
  fetchSchoolPaperDetailMock,
} = vi.hoisted(() => ({
  fetchExamFiltersMock: vi.fn(),
  fetchClassActivityMock: vi.fn(),
  fetchPracticeListMock: vi.fn(),
  fetchPracticeDetailMock: vi.fn(),
  fetchPracticeMonthlyMock: vi.fn(),
  fetchSchoolPaperListMock: vi.fn(),
  fetchSchoolPaperDetailMock: vi.fn(),
}))

vi.mock('../services/api.js', () => ({
  fetchExamFilters: (...args) => fetchExamFiltersMock(...args),
  fetchClassActivity: (...args) => fetchClassActivityMock(...args),
  fetchPracticeList: (...args) => fetchPracticeListMock(...args),
  fetchPracticeDetail: (...args) => fetchPracticeDetailMock(...args),
  fetchPracticeMonthly: (...args) => fetchPracticeMonthlyMock(...args),
  fetchSchoolPaperList: (...args) => fetchSchoolPaperListMock(...args),
  fetchSchoolPaperDetail: (...args) => fetchSchoolPaperDetailMock(...args),
}))

const monthlyData = {
  data: [
    { month: '9月', count: 4, participation: 92, avgScore: 84.5 },
    { month: '10月', count: 6, participation: 88, avgScore: 86.5 },
  ],
}

const mountTeachingMonitor = () => mount(TeachingMonitor, {
  global: {
    stubs: {
      teleport: true,
      AppNavBar: { template: '<div data-testid="app-nav-bar"></div>' },
      FilterBar: { template: '<div data-testid="filter-bar"></div>' },
      DataCard: { template: '<div><slot /></div>' },
      DataTable: {
        props: ['data'],
        template: '<div data-testid="data-table">{{ (data || []).map((item) => item.class || item.name || item.month).join(" ") }}</div>',
      },
    },
  },
})

const getActionButton = (wrapper, text) => wrapper.findAll('button').find((button) => button.text().includes(text))
const getToggleButton = (wrapper, text) => wrapper.findAll('.toggle-btn').find((button) => button.text().trim() === text)

beforeEach(() => {
  vi.clearAllMocks()

  fetchClassActivityMock.mockResolvedValue([
    {
      rank: 1,
      class: '高三(1)班',
      onlineCount: 49,
      handCount: 14,
      practiceCount: 4,
      completion: 92,
    },
  ])
  fetchPracticeDetailMock.mockReset()
  fetchSchoolPaperDetailMock.mockReset()
  fetchPracticeListMock.mockResolvedValue([
    {
      id: 101,
      name: '函数小练',
      publishTime: '2025-03-01 08:00',
      submitCount: 45,
      totalCount: 50,
      completion: 90,
    },
  ])
  fetchPracticeDetailMock.mockResolvedValue({
    name: '函数小练',
    publishTime: '2025-03-01 08:00',
    submitCount: 45,
    totalCount: 50,
    completion: 90,
    classStats: {
      total: 50,
      avgScore: 84.2,
      maxScore: 97,
      minScore: 52,
      excellentRate: 32,
      passRate: 88,
    },
    weakPoints: [
      { name: '导数应用', wrongCount: 12, errorRate: 24 },
    ],
    questions: [
      { no: 1, type: '选择题', topic: '函数', accuracy: 92 },
    ],
  })
  fetchSchoolPaperListMock.mockResolvedValue([
    {
      id: 201,
      name: '校本卷一',
      publishTime: '2025-03-05 10:00',
      submitCount: 48,
      totalCount: 50,
      completion: 96,
    },
  ])
  fetchSchoolPaperDetailMock.mockResolvedValue({
    name: '校本卷一',
    publishTime: '2025-03-05 10:00',
    submitCount: 48,
    totalCount: 50,
    completion: 96,
    classStats: {
      total: 50,
      avgScore: 86.5,
      maxScore: 99,
      minScore: 58,
      excellentRate: 40,
      passRate: 92,
    },
    weakPoints: [
      { name: '立体几何', wrongCount: 10, errorRate: 20 },
    ],
    questions: [
      { no: 2, type: '解答题', topic: '立体几何', accuracy: 68 },
    ],
  })
  fetchPracticeMonthlyMock.mockResolvedValue(monthlyData)
  fetchExamFiltersMock.mockResolvedValue({
    academicYears: ['2025-2026'],
    grades: ['高三'],
    subjects: ['数学'],
  })
})

describe('TeachingMonitor', () => {
  it('renders without crashing before monthly data resolves and shows activity data afterwards', async () => {
    let resolveMonthly
    const monthlyPromise = new Promise((resolve) => {
      resolveMonthly = resolve
    })

    fetchPracticeMonthlyMock.mockReturnValueOnce(monthlyPromise)

    const wrapper = mountTeachingMonitor()

    expect(wrapper.text()).toContain('班级活跃指数')
    expect(wrapper.text()).toContain('练习')
    expect(wrapper.text()).toContain('校本卷')

    resolveMonthly({
      data: [
        { month: '9月', count: 4, participation: 92, avgScore: 84.5 },
      ],
    })

    await flushPromises()

    expect(fetchClassActivityMock).toHaveBeenCalledTimes(1)
    expect(fetchPracticeMonthlyMock).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('高三(1)班')
  })

  it('resets the monthly drawer back to table view after closing and reopening', async () => {
    const wrapper = mountTeachingMonitor()
    await flushPromises()

    const monthlyButton = getActionButton(wrapper, '月度情况')
    expect(monthlyButton).toBeTruthy()

    await monthlyButton.trigger('click')
    await flushPromises()

    const chartButton = getToggleButton(wrapper, '图表')
    const tableButton = getToggleButton(wrapper, '表格')
    expect(chartButton).toBeTruthy()
    expect(tableButton).toBeTruthy()

    await chartButton.trigger('click')
    await flushPromises()

    const switchedChartButton = getToggleButton(wrapper, '图表')
    const switchedTableButton = getToggleButton(wrapper, '表格')
    expect(switchedChartButton.classes()).toContain('active')
    expect(switchedTableButton.classes()).not.toContain('active')
    expect(wrapper.text()).toContain('本学期统计')
    expect(wrapper.text()).toContain('10')
    expect(wrapper.text()).toContain('90%')
    expect(wrapper.text()).toContain('85.5')

    const monthlyCloseButton = wrapper.findAll('.drawer-overlay')[1].find('.drawer-close')
    await monthlyCloseButton.trigger('click')
    await flushPromises()

    await monthlyButton.trigger('click')
    await flushPromises()

    const reopenedChartButton = getToggleButton(wrapper, '图表')
    const reopenedTableButton = getToggleButton(wrapper, '表格')
    expect(reopenedTableButton.classes()).toContain('active')
    expect(reopenedChartButton.classes()).not.toContain('active')
  })

  it('opens practice detail drawer, drills into detail, and resets back to list after reopening', async () => {
    const wrapper = mountTeachingMonitor()
    await flushPromises()

    const practiceButton = getActionButton(wrapper, '查看明细')
    expect(practiceButton).toBeTruthy()

    await practiceButton.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('选择练习')
    expect(wrapper.text()).toContain('函数小练')
    expect(wrapper.text()).toContain('提交 45/50人')

    const practiceItem = wrapper.find('.drawer-overlay .practice-item')
    expect(practiceItem.exists()).toBe(true)
    await practiceItem.trigger('click')
    await flushPromises()

    expect(fetchPracticeDetailMock).toHaveBeenCalledWith(101)
    expect(wrapper.text()).toContain('练习详情')
    expect(wrapper.text()).toContain('班级总体情况')
    expect(wrapper.text()).toContain('导数应用')
    expect(wrapper.text()).toContain('选择题')

    const practiceCloseButton = wrapper.findAll('.drawer-overlay')[0].find('.drawer-close')
    await practiceCloseButton.trigger('click')
    await flushPromises()

    await practiceButton.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('选择练习')
    expect(wrapper.text()).not.toContain('练习详情')
  })

  it('opens school paper drawer, drills into detail, and resets back to list after reopening', async () => {
    const wrapper = mountTeachingMonitor()
    await flushPromises()

    const schoolPaperButton = getActionButton(wrapper, '校本卷')
    expect(schoolPaperButton).toBeTruthy()

    await schoolPaperButton.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('选择校本卷')
    expect(wrapper.text()).toContain('校本卷一')
    expect(wrapper.text()).toContain('提交 48/50人')

    const schoolPaperItem = wrapper.findAll('.drawer-overlay')[2].find('.practice-item')
    expect(schoolPaperItem.exists()).toBe(true)
    await schoolPaperItem.trigger('click')
    await flushPromises()

    expect(fetchSchoolPaperDetailMock).toHaveBeenCalledWith(201)
    expect(wrapper.text()).toContain('校本卷详情')
    expect(wrapper.text()).toContain('班级总体情况')
    expect(wrapper.text()).toContain('立体几何')
    expect(wrapper.text()).toContain('解答题')

    const schoolPaperCloseButton = wrapper.findAll('.drawer-overlay')[2].find('.drawer-close')
    await schoolPaperCloseButton.trigger('click')
    await flushPromises()

    await schoolPaperButton.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('选择校本卷')
    expect(wrapper.text()).not.toContain('校本卷详情')
  })

  it('keeps the practice detail state and shows an error message when detail loading fails', async () => {
    fetchPracticeDetailMock.mockRejectedValueOnce(new Error('practice detail failed'))

    const wrapper = mountTeachingMonitor()
    await flushPromises()

    const practiceButton = getActionButton(wrapper, '查看明细')
    await practiceButton.trigger('click')
    await flushPromises()

    const practiceItem = wrapper.find('.drawer-overlay .practice-item')
    await practiceItem.trigger('click')
    await flushPromises()

    expect(fetchPracticeDetailMock).toHaveBeenCalledWith(101)
    expect(wrapper.text()).toContain('练习详情')
    expect(wrapper.text()).toContain('练习详情加载失败')
    expect(wrapper.text()).not.toContain('选择练习')
  })

  it('keeps the school paper detail state and shows an error message when detail loading fails', async () => {
    fetchSchoolPaperDetailMock.mockRejectedValueOnce(new Error('school paper detail failed'))

    const wrapper = mountTeachingMonitor()
    await flushPromises()

    const schoolPaperButton = getActionButton(wrapper, '校本卷')
    await schoolPaperButton.trigger('click')
    await flushPromises()

    const schoolPaperItem = wrapper.findAll('.drawer-overlay')[2].find('.practice-item')
    await schoolPaperItem.trigger('click')
    await flushPromises()

    expect(fetchSchoolPaperDetailMock).toHaveBeenCalledWith(201)
    expect(wrapper.text()).toContain('校本卷详情')
    expect(wrapper.text()).toContain('校本卷详情加载失败')
    expect(wrapper.text()).not.toContain('选择校本卷')
  })
})
