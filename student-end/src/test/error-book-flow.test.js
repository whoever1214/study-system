import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import ErrorBook from '../views/ErrorBook.vue'
import RetryTraining from '../views/RetryTraining.vue'
import QuestionAnalysis from '../views/QuestionAnalysis.vue'
import { installMockStudentApi } from './mockStudentApi.js'
import { flushAsyncWork, mountWithRouter, waitForRoute, waitForText } from './test-utils.js'

describe('学生端错题闭环回归', () => {
  it('覆盖错题本到再练再到试题解析的主链路', async () => {
    const { state, fetchMock } = installMockStudentApi()
    const { wrapper: errorBookWrapper, router: errorBookRouter } = await mountWithRouter(
      ErrorBook,
      '/error-book?reportId=1&subject=%E6%95%B0%E5%AD%A6'
    )

    await waitForText(errorBookWrapper, '导数综合应用题')

    expect(errorBookWrapper.text()).toContain('当前来自报告')
    expect(errorBookWrapper.text()).toContain('高三上学期第二次月考')
    expect(errorBookWrapper.text()).toContain('导数综合应用题')

    const selects = errorBookWrapper.findAll('select')
    expect(selects[0].element.value).toBe('数学')
    expect(state.errorQuestionListData[0].masteryStatus).toBe('需复盘')

    const questionCard = errorBookWrapper.findAll('.question-card').find(card => card.text().includes('导数综合应用题'))
    expect(questionCard).toBeTruthy()

    const retryButton = questionCard?.findAll('button').find(button => button.text() === '再练一次')
    expect(retryButton).toBeTruthy()

    await retryButton.trigger('click')
    await waitForText(errorBookWrapper, '开始再练')

    expect(errorBookWrapper.text()).toContain('系统已为你准备针对这道错题的再练流程')

    const confirmButton = errorBookWrapper.findAll('.support-actions .btn').find(button => button.text() === '开始再练')
    expect(confirmButton).toBeTruthy()

    await confirmButton.trigger('click')
    await waitForRoute(errorBookRouter, '/error-book/1/retry')

    expect(errorBookRouter.currentRoute.value.fullPath).toBe('/error-book/1/retry')
    expect(state.errorQuestionListData.find(item => item.id === 1)?.masteryStatus).toBe('待练习')

    const { wrapper: retryWrapper, router: retryRouter } = await mountWithRouter(RetryTraining, '/error-book/1/retry')
    await waitForText(retryWrapper, '导数综合应用题')

    expect(retryWrapper.text()).toContain('错题本 / 高三上学期第二次月考 / 再练训练')
    expect(retryWrapper.text()).toContain('导数综合应用题')
    expect(retryWrapper.text()).toContain('导数与函数单调性')

    const answerTextarea = retryWrapper.findAll('textarea')[0]
    await answerTextarea.setValue('先求导并结合单调区间重新判断极值点，再复核分类讨论。')

    const masterySelect = retryWrapper.findAll('select')[1]
    await masterySelect.setValue('高')

    const noteTextarea = retryWrapper.findAll('textarea')[1]
    await noteTextarea.setValue('重新梳理解题步骤并补做同类题')

    const checkboxes = retryWrapper.findAll('input[type="checkbox"]')
    await checkboxes[0].setValue(true)
    await checkboxes[2].setValue(true)

    const submitTrainingButton = retryWrapper.findAll('button').find(button => button.text() === '提交训练结果')
    expect(submitTrainingButton).toBeTruthy()

    await submitTrainingButton.trigger('click')
    await flushAsyncWork()

    expect(retryWrapper.text()).toContain('已提交本轮训练结果：已完成针对训练。')
    expect(state.errorQuestionListData.find(item => item.id === 1)?.masteryStatus).toBe('已完成')
    expect(state.errorQuestionListData.find(item => item.id === 1)?.suggestion).toContain('自评掌握度：高')
    expect(state.errorQuestionListData.find(item => item.id === 1)?.suggestion).toContain('审题不清、步骤不完整')

    const analysisButton = retryWrapper.findAll('.page-actions .btn').find(button => button.text() === '查看解析')
    expect(analysisButton).toBeTruthy()

    await analysisButton.trigger('click')
    await waitForRoute(retryRouter, '/reports/1/analysis?questionId=2&from=retry-training')

    expect(retryRouter.currentRoute.value.fullPath).toBe('/reports/1/analysis?questionId=2&from=retry-training')

    const { wrapper: analysisWrapper, router: analysisRouter } = await mountWithRouter(
      QuestionAnalysis,
      '/reports/1/analysis?questionId=2&from=retry-training'
    )
    await waitForText(analysisWrapper, '导数与极值综合')

    expect(analysisWrapper.text()).toContain('当前来自错题本')
    expect(analysisWrapper.text()).toContain('第 12 题 · 导数与极值综合')

    const highlightedCards = analysisWrapper.findAll('.highlighted')
    expect(highlightedCards).toHaveLength(1)
    expect(highlightedCards[0].text()).toContain('导数与极值综合')

    const highlightedViewOriginalButton = highlightedCards[0].findAll('button').find(button => button.text() === '查看原题')
    expect(highlightedViewOriginalButton).toBeTruthy()

    await highlightedViewOriginalButton.trigger('click')
    await flushAsyncWork()

    expect(analysisWrapper.text()).toContain('已知函数 f(x)=x³-3ax²+3x，讨论其极值点个数。')
    expect(analysisWrapper.text()).toContain('先求导 f\'(x)=3x²-6ax+3，再由判别式与导函数零点讨论。')

    const reviewButton = highlightedCards[0].findAll('button').find(button => button.text() === '加入复盘')
    expect(reviewButton).toBeTruthy()

    await reviewButton.trigger('click')
    await flushAsyncWork()
    await nextTick()

    expect(analysisWrapper.text()).toContain('已加入复盘清单')
    expect(state.questionAnalysisData[1].questions.find(item => item.id === 2)?.addedToReview).toBe(true)

    const addedReviewItem = state.errorQuestionListData.find(item => item.reportId === 1 && item.questionTitle === '导数与极值综合')
    expect(addedReviewItem).toBeTruthy()
    expect(addedReviewItem?.masteryStatus).toBe('需复盘')
    expect(addedReviewItem?.questionId).toBe(2)
    expect(addedReviewItem?.suggestion).toContain('失分集中在分类讨论不完整')

    const relatedErrorBookButton = analysisWrapper.findAll('.page-actions .btn').find(button => button.text() === '查看复盘结果')
    expect(relatedErrorBookButton).toBeTruthy()

    await relatedErrorBookButton.trigger('click')
    await waitForRoute(analysisRouter, '/error-book?reportId=1&subject=%E6%95%B0%E5%AD%A6')

    expect(analysisRouter.currentRoute.value.fullPath).toBe('/error-book?reportId=1&subject=%E6%95%B0%E5%AD%A6')
    expect(fetchMock).toHaveBeenCalled()
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/auth/login'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/error-book'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/error-book/1/retry'))).toBe(true)
  })
})
