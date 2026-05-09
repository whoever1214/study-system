import { describe, expect, it } from 'vitest'
import TaskCenter from '../views/TaskCenter.vue'
import TaskExecution from '../views/TaskExecution.vue'
import { installMockStudentApi } from './mockStudentApi.js'
import { flushAsyncWork, mountWithRouter, waitForRoute, waitForText } from './test-utils.js'

describe('学生端学习任务闭环回归', () => {
  it('覆盖学习任务到任务执行的主链路', async () => {
    const { state, fetchMock } = installMockStudentApi()
    const { wrapper: taskCenterWrapper, router: taskCenterRouter } = await mountWithRouter(TaskCenter, '/tasks')
    await waitForText(taskCenterWrapper, '三角函数课后作业')

    expect(taskCenterWrapper.text()).toContain('学习任务')
    expect(taskCenterWrapper.text()).toContain('三角函数课后作业')
    expect(taskCenterWrapper.text()).toContain('英语阅读理解专项练习')
    expect(taskCenterWrapper.text()).toContain('高三物理周测卷')

    const filters = taskCenterWrapper.findAll('select')
    await filters[0].setValue('作业')
    await flushAsyncWork()

    expect(taskCenterWrapper.text()).toContain('三角函数课后作业')
    expect(taskCenterWrapper.text()).not.toContain('英语阅读理解专项练习')

    await filters[1].setValue('待完成')
    await flushAsyncWork()

    expect(taskCenterWrapper.text()).toContain('三角函数课后作业')
    expect(taskCenterWrapper.text()).not.toContain('高三物理周测卷')

    const targetCard = taskCenterWrapper.findAllComponents({ name: 'DataCard' }).find(card => card.text().includes('三角函数课后作业'))
    const detailButton = targetCard?.findAll('button').find(button => button.text() === '查看详情')
    expect(detailButton).toBeTruthy()

    await detailButton.trigger('click')
    await flushAsyncWork()

    expect(taskCenterWrapper.text()).toContain('巩固三角函数图像、诱导公式与基础恒等变换。')
    expect(taskCenterWrapper.text()).toContain('先完成基础题，再做提高题。')
    expect(taskCenterWrapper.text()).toContain('开始作答')

    const startButton = targetCard?.findAll('button').find(button => button.text() === '继续处理')
    expect(startButton).toBeTruthy()

    await startButton.trigger('click')
    await waitForRoute(taskCenterRouter, '/tasks/1/execute')

    expect(taskCenterRouter.currentRoute.value.fullPath).toBe('/tasks/1/execute')
    expect(state.taskListData.find(item => item.id === 1)?.status).toBe('待完成')

    const { wrapper: taskExecutionWrapper, router: taskExecutionRouter } = await mountWithRouter(TaskExecution, '/tasks/1/execute')
    await waitForText(taskExecutionWrapper, '学习任务 / 三角函数课后作业 / 任务执行')

    expect(taskExecutionWrapper.text()).toContain('学习任务 / 三角函数课后作业 / 任务执行')
    expect(taskExecutionWrapper.text()).toContain('学科：数学')
    expect(taskExecutionWrapper.text()).toContain('类型：作业')
    expect(taskExecutionWrapper.text()).toContain('发布时间：2026-03-19 16:00')
    expect(taskExecutionWrapper.text()).toContain('巩固三角函数图像、诱导公式与基础恒等变换。')
    expect(taskExecutionWrapper.text()).toContain('先阅读任务目标与教师提示。')

    const textareas = taskExecutionWrapper.findAll('textarea')
    await textareas[0].setValue('已完成基础题、提高题，并重新整理了诱导公式的易错点。')
    await textareas[1].setValue('已完成基础题并整理错因')

    const confidenceSelect = taskExecutionWrapper.findAll('select')[1]
    await confidenceSelect.setValue('高')

    const submitButton = taskExecutionWrapper.findAll('button').find(button => button.text() === '提交执行结果')
    expect(submitButton).toBeTruthy()

    await submitButton.trigger('click')
    await flushAsyncWork()

    expect(taskExecutionWrapper.text()).toContain('已提交任务执行结果：本次任务已完成。')
    expect(state.taskListData.find(item => item.id === 1)?.status).toBe('已完成')

    const backButton = taskExecutionWrapper.findAll('button').find(button => button.text() === '返回任务列表')
    expect(backButton).toBeTruthy()

    await backButton.trigger('click')
    await waitForRoute(taskExecutionRouter, '/tasks')

    expect(taskExecutionRouter.currentRoute.value.fullPath).toBe('/tasks')
    expect(fetchMock).toHaveBeenCalled()
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/tasks'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/tasks/1/continue'))).toBe(true)
  })

  it('覆盖任务执行异常态：继续处理中必须填写卡点', async () => {
    const { state } = installMockStudentApi()
    const { wrapper } = await mountWithRouter(TaskExecution, '/tasks/1/execute')
    await waitForText(wrapper, '学习任务 / 三角函数课后作业 / 任务执行')

    const selects = wrapper.findAll('select')
    await selects[0].setValue('仍需继续处理')
    await selects[1].setValue('低')
    await flushAsyncWork()

    let textareas = wrapper.findAll('textarea')
    await textareas[0].setValue('目前完成了基础题，但提高题还没完全理清思路。')
    await textareas[2].setValue('已定位到诱导公式应用处仍有混淆。')

    const submitButton = wrapper.findAll('button').find(button => button.text() === '提交执行结果')
    expect(submitButton).toBeTruthy()

    await submitButton.trigger('click')
    await flushAsyncWork()

    expect(wrapper.text()).toContain('若仍需继续处理，请填写当前卡点。')
    expect(state.taskListData.find(item => item.id === 1)?.status).toBe('待完成')

    const blockerTextarea = wrapper.findAll('textarea')[1]
    await blockerTextarea.setValue('提高题的三角恒等变换步骤还不够稳定。')

    const noteTextarea = wrapper.findAll('textarea')[2]
    await noteTextarea.setValue('计划今晚继续补两道同类题再提交。')

    await submitButton.trigger('click')
    await flushAsyncWork()

    expect(wrapper.text()).toContain('已提交任务执行结果：仍需继续处理。')
    expect(state.taskListData.find(item => item.id === 1)?.status).toBe('待完成')
    expect(state.taskListData.find(item => item.id === 1)?.summary).toContain('任务仍在推进中')
  })
})
