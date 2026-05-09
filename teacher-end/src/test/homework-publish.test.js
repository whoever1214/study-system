import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import HomeworkPublish from '../views/HomeworkPublish.vue'

const {
  fetchHomeworkFiltersMock,
  fetchHomeworkPublishListMock,
} = vi.hoisted(() => ({
  fetchHomeworkFiltersMock: vi.fn(),
  fetchHomeworkPublishListMock: vi.fn(),
}))

vi.mock('../services/api.js', () => ({
  fetchHomeworkFilters: (...args) => fetchHomeworkFiltersMock(...args),
  fetchHomeworkPublishList: (...args) => fetchHomeworkPublishListMock(...args),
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

describe('HomeworkPublish', () => {
  beforeEach(() => {
    fetchHomeworkFiltersMock.mockReset()
    fetchHomeworkPublishListMock.mockReset()
  })

  it('loads real filter config and list, then filters by status tab locally', async () => {
    fetchHomeworkFiltersMock.mockResolvedValue({
      subjects: ['全部', '数学'],
      types: ['课后作业', '校本作业'],
      statuses: ['全部', '待发布', '已发布', '草稿'],
    })
    fetchHomeworkPublishListMock.mockResolvedValue({
      list: [
        {
          id: 1,
          name: '课后作业 - 概率统计',
          grade: '高三',
          subject: '数学',
          creator: '张老师',
          publishTime: '2026-03-12 10:00',
          type: '课后作业',
          status: '待发布',
        },
        {
          id: 2,
          name: '校本作业 - 高考模拟卷',
          grade: '高三',
          subject: '数学',
          creator: '李老师',
          publishTime: '2026-03-11 14:00',
          type: '校本作业',
          status: '已发布',
        },
        {
          id: 3,
          name: '课后作业 - 函数图像',
          grade: '高三',
          subject: '数学',
          creator: '张老师',
          publishTime: '2026-03-09 09:00',
          type: '课后作业',
          status: '草稿',
        },
      ],
      total: 3,
    })

    const wrapper = mount(HomeworkPublish, globalMountOptions)
    await flushPromises()

    expect(fetchHomeworkFiltersMock).toHaveBeenCalledTimes(1)
    expect(fetchHomeworkPublishListMock).toHaveBeenCalledWith({ subject: '数学', type: '' })
    expect(wrapper.text()).toContain('课后作业 - 概率统计')
    expect(wrapper.text()).toContain('校本作业 - 高考模拟卷')
    expect(wrapper.text()).toContain('课后作业 - 函数图像')

    const draftTab = wrapper.findAll('button').find((button) => button.text().includes('草稿箱'))
    expect(draftTab).toBeTruthy()
    await draftTab.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('课后作业 - 函数图像')
    expect(wrapper.text()).not.toContain('课后作业 - 概率统计')
    expect(wrapper.text()).not.toContain('校本作业 - 高考模拟卷')
  })
})
