import { describe, expect, it } from 'vitest'
import ReportCenter from '../views/ReportCenter.vue'
import ReportDetail from '../views/ReportDetail.vue'
import QuestionAnalysis from '../views/QuestionAnalysis.vue'
import { installMockStudentApi } from './mockStudentApi.js'
import { flushAsyncWork, mountWithRouter, waitForRoute, waitForText } from './test-utils.js'

describe('学生端成绩报告闭环回归', () => {
  it('覆盖报告中心到报告详情再到试题解析与错题本的主链路', async () => {
    const { state, fetchMock } = installMockStudentApi()
    const { wrapper: reportCenterWrapper, router: reportCenterRouter } = await mountWithRouter(ReportCenter, '/reports')

    await waitForText(reportCenterWrapper, '高三上学期第二次月考')

    expect(reportCenterWrapper.text()).toContain('成绩报告')
    expect(reportCenterWrapper.text()).toContain('高三上学期英语周测')
    expect(reportCenterWrapper.text()).toContain('高三物理专题测验')

    const filters = reportCenterWrapper.findAll('select')
    await filters[1].setValue('英语')
    await flushAsyncWork()

    expect(reportCenterWrapper.text()).toContain('高三上学期英语周测')
    expect(reportCenterWrapper.text()).not.toContain('高三上学期第二次月考')

    await filters[1].setValue('数学')
    await flushAsyncWork()
    await waitForText(reportCenterWrapper, '高三上学期第二次月考')

    const mathCard = reportCenterWrapper.findAllComponents({ name: 'DataCard' }).find(card => card.text().includes('高三上学期第二次月考'))
    const reportButton = mathCard?.findAll('button').find(button => button.text() === '查看报告')
    expect(reportButton).toBeTruthy()

    await reportButton.trigger('click')
    await waitForRoute(reportCenterRouter, '/reports/1')

    const { wrapper: reportDetailWrapper, router: reportDetailRouter } = await mountWithRouter(ReportDetail, '/reports/1')
    await waitForText(reportDetailWrapper, '函数与数列表现稳定，导数综合题仍有提升空间。')

    expect(reportDetailWrapper.text()).toContain('成绩总览')
    expect(reportDetailWrapper.text()).toContain('原始分详情')
    expect(reportDetailWrapper.text()).toContain('150')
    expect(reportDetailWrapper.text()).toContain('68')
    expect(reportDetailWrapper.text()).toContain('54')
    expect(reportDetailWrapper.text()).toContain('查看试题解析')

    const analysisButton = reportDetailWrapper.findAll('button').find(button => button.text() === '试题解析')
    expect(analysisButton).toBeTruthy()

    await analysisButton.trigger('click')
    await waitForRoute(reportDetailRouter, '/reports/1/analysis')

    const { wrapper: analysisWrapper, router: analysisRouter } = await mountWithRouter(QuestionAnalysis, '/reports/1/analysis')
    await waitForText(analysisWrapper, '导数与极值综合')

    expect(analysisWrapper.text()).toContain('高三上学期第二次月考')
    expect(analysisWrapper.text()).toContain('导数与极值综合')

    const targetCard = analysisWrapper.findAllComponents({ name: 'DataCard' }).find(card => card.text().includes('导数与极值综合'))
    const addReviewButton = targetCard?.findAll('button').find(button => button.text() === '加入复盘')
    expect(addReviewButton).toBeTruthy()

    await addReviewButton.trigger('click')
    await waitForText(analysisWrapper, '已加入复盘清单')

    expect(state.questionAnalysisData[1].questions.find(item => item.id === 2)?.addedToReview).toBe(true)

    const openErrorBookButton = analysisWrapper.findAll('.page-actions .btn').find(button => button.text() === '查看复盘结果')
    expect(openErrorBookButton).toBeTruthy()

    await openErrorBookButton.trigger('click')
    await waitForRoute(analysisRouter, '/error-book?reportId=1&subject=%E6%95%B0%E5%AD%A6')

    expect(fetchMock).toHaveBeenCalled()
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/reports/filters'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => {
      const requestUrl = new URL(String(url), 'http://localhost')
      return requestUrl.pathname === '/api/student/reports' && requestUrl.searchParams.get('subject') === '数学'
    })).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/reports/1'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/reports/1/questions/analysis'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/reports/1/questions/2/review'))).toBe(true)
  })
})
