import { afterEach, describe, expect, it, vi } from 'vitest'
import PersonalCenter from '../views/PersonalCenter.vue'
import { installMockStudentApi } from './mockStudentApi.js'
import { flushAsyncWork, mountWithRouter, waitForCondition, waitForText } from './test-utils.js'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('学生端个人中心回归', () => {
  it('覆盖个人资料加载、帮助、反馈与编辑资料的真实接口适配层链路', async () => {
    vi.useFakeTimers()

    const { state, fetchMock } = installMockStudentApi()
    const { wrapper } = await mountWithRouter(PersonalCenter, '/profile')

    await waitForText(wrapper, '李同学')

    expect(wrapper.text()).toContain('个人中心')
    expect(wrapper.text()).toContain('市第一中学')
    expect(wrapper.text()).toContain('高三(1)班')
    expect(wrapper.text()).toContain('2026032101')
    expect(wrapper.text()).toContain('数学 / 英语')
    expect(wrapper.text()).toContain('24')
    expect(wrapper.text()).toContain('18')

    const supportItems = wrapper.findAll('.support-item')
    await supportItems[0].trigger('click')
    await waitForText(wrapper, '如何查看最近一次成绩报告？')

    expect(wrapper.text()).toContain('任务执行后如何查看结果？')
    await wrapper.find('.modal-header .close-btn').trigger('click')
    await flushAsyncWork()

    await supportItems[1].trigger('click')
    await waitForText(wrapper, '提交反馈')

    const feedbackRadios = wrapper.findAll('input[type="radio"]')
    await feedbackRadios[0].setValue(true)

    const textarea = wrapper.find('textarea')
    await textarea.setValue('错题复盘入口建议增加最近访问记录')

    const contactInput = wrapper.find('input[placeholder="手机号或邮箱"]')
    await contactInput.setValue('13800138000')

    const feedbackSubmitButton = wrapper.findAll('button').find(button => button.text() === '提交反馈')
    expect(feedbackSubmitButton).toBeTruthy()

    await feedbackSubmitButton.trigger('click')
    await waitForText(wrapper, '反馈已提交成功！')
    vi.runOnlyPendingTimers()
    await flushAsyncWork()

    expect(state.feedbackSubmissions).toHaveLength(1)
    expect(state.feedbackSubmissions[0]).toMatchObject({
      type: 'bug',
      content: '错题复盘入口建议增加最近访问记录',
      contact: '13800138000'
    })

    const editButtons = wrapper.findAll('.edit-btn')
    await editButtons[1].trigger('click')
    await waitForText(wrapper, '编辑账号信息')

    const modalInputs = wrapper.findAll('.modal-card .input')
    await modalInputs[0].setValue('13912345678')
    await modalInputs[1].setValue('updated@example.com')

    const saveButton = wrapper.findAll('.modal-card .btn').find(button => button.text() === '保存')
    expect(saveButton).toBeTruthy()

    await saveButton.trigger('click')
    await waitForCondition(
      () => state.studentProfile.phone === '13912345678' && state.studentProfile.email === 'updated@example.com',
      'Timed out waiting for profile update'
    )
    await waitForText(wrapper, '保存成功！')
    vi.runOnlyPendingTimers()
    await flushAsyncWork()

    expect(wrapper.text()).toContain('13912345678')
    expect(wrapper.text()).toContain('updated@example.com')
    expect(fetchMock).toHaveBeenCalled()
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/profile'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/help/articles'))).toBe(true)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/student/feedback'))).toBe(true)
  })
})
