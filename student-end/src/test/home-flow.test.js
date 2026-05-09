import { describe, expect, it } from 'vitest'
import HomePage from '../views/HomePage.vue'
import { installMockStudentApi } from './mockStudentApi.js'
import { mountWithRouter, waitForText } from './test-utils.js'

describe('学生端首页回归', () => {
  it('覆盖首页摘要卡片的真实接口适配层链路', async () => {
    const { state, fetchMock } = installMockStudentApi()
    const { wrapper } = await mountWithRouter(HomePage, '/')

    await waitForText(wrapper, '高三上学期第二次月考')

    expect(wrapper.text()).toContain('学习首页')
    expect(wrapper.text()).toContain('高三上学期第二次月考')
    expect(wrapper.text()).toContain('122')
    expect(wrapper.text()).toContain('班级前 15%')
    expect(wrapper.text()).toContain('三角函数课后作业')
    expect(wrapper.text()).toContain('英语阅读理解专项练习')
    expect(wrapper.text()).toContain('当前共有 2 项未完成或待处理任务。')
    expect(wrapper.text()).toContain('导数综合应用题')
    expect(wrapper.text()).toContain('薄弱学科：数学')
    expect(wrapper.text()).toContain('当前有 1 道错题待复盘。')

    expect(state.taskListData.filter(item => item.status !== '已完成')).toHaveLength(2)
    expect(fetchMock).toHaveBeenCalled()
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/auth/login'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/home/summary'))).toBe(true)
  })
})
