export const taskFilterOptions = {
  categories: ['全部', '作业', '练习', '试卷'],
  statuses: ['全部', '待完成', '已提交', '已完成']
}

export const taskListData = [
  {
    id: 1,
    title: '三角函数课后作业',
    category: '作业',
    subject: '数学',
    publishTime: '2026-03-19 16:00',
    status: '待完成',
    summary: '聚焦诱导公式与图像变换，建议先完成基础题再做提升题。',
    detail: {
      goal: '巩固三角函数图像、诱导公式与基础恒等变换。',
      teacherTip: '先完成基础题，再做提高题。',
      nextAction: '开始作答'
    }
  },
  {
    id: 2,
    title: '英语阅读理解专项练习',
    category: '练习',
    subject: '英语',
    publishTime: '2026-03-17 19:30',
    status: '已提交',
    summary: '已提交等待批改，可在结果返回后进入报告或错题复盘。',
    detail: {
      goal: '提升主旨题、细节题和推断题处理能力。',
      teacherTip: '关注段落主题句和选项干扰项。',
      nextAction: '等待结果'
    }
  },
  {
    id: 3,
    title: '高三物理周测卷',
    category: '试卷',
    subject: '物理',
    publishTime: '2026-03-14 10:00',
    status: '已完成',
    summary: '测验已完成，可继续查看成绩结果并进入错题本复盘。',
    detail: {
      goal: '完成一轮力学与电学周测，定位薄弱模块。',
      teacherTip: '做完后先看报告，再重点复盘错题。',
      nextAction: '查看结果'
    }
  }
]
