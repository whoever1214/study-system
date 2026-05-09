// 作业相关Mock数据

// 作业报告数据
export const homeworkReportData = [
  {
    id: 1,
    name: '课后作业 - 三角函数',
    grade: '高三',
    creator: '张老师',
    publishTime: '2026-03-10 10:00',
    subject: '数学',
    status: '已结束'
  },
  {
    id: 2,
    name: '校本作业 - 数列专题',
    grade: '高三',
    creator: '李老师',
    publishTime: '2026-03-08 14:00',
    subject: '数学',
    status: '已结束'
  },
  {
    id: 3,
    name: '课后作业 - 导数应用',
    grade: '高三',
    creator: '张老师',
    publishTime: '2026-03-05 09:00',
    subject: '数学',
    status: '已结束'
  },
  {
    id: 4,
    name: '周测作业 - 综合练习',
    grade: '高三',
    creator: '王老师',
    publishTime: '2026-03-01 15:00',
    subject: '数学',
    status: '已结束'
  }
]

// 作业发布数据
export const homeworkPublishData = [
  {
    id: 1,
    name: '课后作业 - 概率统计',
    grade: '高三',
    subject: '数学',
    creator: '张老师',
    publishTime: '2026-03-12 10:00',
    type: '课后作业',
    status: '待发布'
  },
  {
    id: 2,
    name: '校本作业 - 高考模拟卷',
    grade: '高三',
    subject: '数学',
    creator: '李老师',
    publishTime: '2026-03-11 14:00',
    type: '校本作业',
    status: '已发布'
  },
  {
    id: 3,
    name: '课后作业 - 函数图像',
    grade: '高三',
    subject: '数学',
    creator: '张老师',
    publishTime: '2026-03-09 09:00',
    type: '课后作业',
    status: '草稿'
  },
  {
    id: 4,
    name: '校本作业 - 专题突破',
    grade: '高三',
    subject: '数学',
    creator: '王老师',
    publishTime: '2026-03-08 16:00',
    type: '校本作业',
    status: '已发布'
  }
]

// 筛选选项
export const homeworkFilterOptions = {
  subjects: ['全部', '语文', '数学', '英语', '物理', '化学', '生物'],
  homeworkTypes: ['课后作业', '校本作业'],
  publishStatuses: ['全部', '待发布', '已发布', '草稿']
}

// API函数
export const getHomeworkReports = (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...homeworkReportData]
      if (params.grade && params.grade !== '全部') {
        filtered = filtered.filter(h => h.grade === params.grade)
      }
      resolve({ data: filtered, total: filtered.length })
    }, 300)
  })
}

export const getHomeworkPublish = (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...homeworkPublishData]
      if (params.subject && params.subject !== '全部') {
        filtered = filtered.filter(h => h.subject === params.subject)
      }
      if (params.type) {
        filtered = filtered.filter(h => h.type === params.type)
      }
      if (params.status && params.status !== '全部') {
        filtered = filtered.filter(h => h.status === params.status)
      }
      resolve({ data: filtered, total: filtered.length })
    }, 300)
  })
}
