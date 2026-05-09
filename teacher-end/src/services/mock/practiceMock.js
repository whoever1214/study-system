// 练习/校本卷相关Mock数据

// 练习1详情数据
const practiceDetail1 = {
  name: '第一周数学测验',
  publishTime: '2026-03-10 14:30',
  submitCount: 45,
  totalCount: 50,
  completion: 90,
  classStats: { total: 50, avgScore: 82.5, maxScore: 98, minScore: 65, excellentRate: 35, passRate: 92 },
  weakPoints: [
    { name: '函数单调性', wrongCount: 12, errorRate: 24 },
    { name: '导数应用', wrongCount: 18, errorRate: 36 },
    { name: '不等式证明', wrongCount: 15, errorRate: 30 }
  ],
  questions: [
    { no: 1, type: '选择题', topic: '集合运算', accuracy: 92 },
    { no: 2, type: '填空题', topic: '函数图像', accuracy: 78 },
    { no: 3, type: '解答题', topic: '导数计算', accuracy: 65 },
    { no: 4, type: '选择题', topic: '三角函数', accuracy: 88 },
    { no: 5, type: '填空题', topic: '数列通项', accuracy: 72 },
    { no: 6, type: '解答题', topic: '不等式', accuracy: 58 }
  ]
}

// 练习2详情数据
const practiceDetail2 = {
  name: '第二周数学测验',
  publishTime: '2026-03-17 14:30',
  submitCount: 42,
  totalCount: 50,
  completion: 84,
  classStats: { total: 50, avgScore: 78.3, maxScore: 95, minScore: 58, excellentRate: 28, passRate: 86 },
  weakPoints: [
    { name: '立体几何', wrongCount: 20, errorRate: 40 },
    { name: '空间向量', wrongCount: 16, errorRate: 32 },
    { name: '概率分布', wrongCount: 12, errorRate: 24 }
  ],
  questions: [
    { no: 1, type: '选择题', topic: '概率', accuracy: 85 },
    { no: 2, type: '填空题', topic: '统计', accuracy: 72 },
    { no: 3, type: '解答题', topic: '立体几何', accuracy: 55 },
    { no: 4, type: '选择题', topic: '向量', accuracy: 78 },
    { no: 5, type: '填空题', topic: '排列组合', accuracy: 68 },
    { no: 6, type: '解答题', topic: '空间向量', accuracy: 52 }
  ]
}

// 练习3详情数据
const practiceDetail3 = {
  name: '函数专项练习',
  publishTime: '2026-03-05 10:00',
  submitCount: 48,
  totalCount: 50,
  completion: 96,
  classStats: { total: 50, avgScore: 88.6, maxScore: 100, minScore: 72, excellentRate: 48, passRate: 98 },
  weakPoints: [
    { name: '复合函数', wrongCount: 8, errorRate: 16 },
    { name: '抽象函数', wrongCount: 6, errorRate: 12 }
  ],
  questions: [
    { no: 1, type: '选择题', topic: '函数概念', accuracy: 96 },
    { no: 2, type: '填空题', topic: '函数定义域', accuracy: 90 },
    { no: 3, type: '解答题', topic: '函数单调性', accuracy: 82 },
    { no: 4, type: '选择题', topic: '函数奇偶性', accuracy: 94 },
    { no: 5, type: '填空题', topic: '函数周期性', accuracy: 86 },
    { no: 6, type: '解答题', topic: '函数图像', accuracy: 78 }
  ]
}

// 校本卷1详情数据
const schoolPaperDetail1 = {
  name: '校本卷 - 函数专题',
  publishTime: '2026-03-05 10:00',
  submitCount: 48,
  totalCount: 50,
  completion: 96,
  classStats: { total: 50, avgScore: 86.2, maxScore: 100, minScore: 58, excellentRate: 42, passRate: 96 },
  weakPoints: [
    { name: '复合函数', wrongCount: 14, errorRate: 29 },
    { name: '函数零点', wrongCount: 10, errorRate: 21 },
    { name: '抽象函数', wrongCount: 16, errorRate: 33 }
  ],
  questions: [
    { no: 1, type: '选择题', topic: '函数概念', accuracy: 94 },
    { no: 2, type: '填空题', topic: '函数定义域', accuracy: 86 },
    { no: 3, type: '解答题', topic: '函数单调性', accuracy: 74 },
    { no: 4, type: '选择题', topic: '函数奇偶性', accuracy: 90 },
    { no: 5, type: '填空题', topic: '函数周期性', accuracy: 78 },
    { no: 6, type: '解答题', topic: '函数图像', accuracy: 62 }
  ]
}

// 校本卷2详情数据
const schoolPaperDetail2 = {
  name: '校本卷 - 几何专题',
  publishTime: '2026-02-28 10:00',
  submitCount: 46,
  totalCount: 50,
  completion: 92,
  classStats: { total: 50, avgScore: 79.5, maxScore: 98, minScore: 55, excellentRate: 30, passRate: 88 },
  weakPoints: [
    { name: '空间向量', wrongCount: 18, errorRate: 36 },
    { name: '立体几何证明', wrongCount: 15, errorRate: 30 },
    { name: '二面角', wrongCount: 20, errorRate: 40 }
  ],
  questions: [
    { no: 1, type: '选择题', topic: '点线面', accuracy: 88 },
    { no: 2, type: '填空题', topic: '空间向量', accuracy: 72 },
    { no: 3, type: '解答题', topic: '线面关系', accuracy: 65 },
    { no: 4, type: '选择题', topic: '面面关系', accuracy: 80 },
    { no: 5, type: '填空题', topic: '二面角', accuracy: 58 },
    { no: 6, type: '解答题', topic: '空间几何', accuracy: 52 }
  ]
}

// 校本卷3详情数据
const schoolPaperDetail3 = {
  name: '校本卷 - 综合测试',
  publishTime: '2026-02-20 10:00',
  submitCount: 50,
  totalCount: 50,
  completion: 100,
  classStats: { total: 50, avgScore: 91.2, maxScore: 100, minScore: 78, excellentRate: 56, passRate: 100 },
  weakPoints: [
    { name: '导数综合', wrongCount: 5, errorRate: 10 },
    { name: '数列综合', wrongCount: 4, errorRate: 8 }
  ],
  questions: [
    { no: 1, type: '选择题', topic: '集合', accuracy: 98 },
    { no: 2, type: '填空题', topic: '函数', accuracy: 92 },
    { no: 3, type: '解答题', topic: '数列', accuracy: 86 },
    { no: 4, type: '选择题', topic: '三角', accuracy: 94 },
    { no: 5, type: '填空题', topic: '立体', accuracy: 88 },
    { no: 6, type: '解答题', topic: '导数', accuracy: 82 }
  ]
}

// 兼容旧版本：导出第一个练习的详情数据
export const practiceDetailData = practiceDetail1
// 兼容旧版本：导出第一个校本卷的详情数据
export const schoolPaperDetailData = schoolPaperDetail1

// 练习月度情况数据
export const practiceMonthlyData = {
  months: ['9月', '10月', '11月', '12月', '1月', '2月', '3月'],
  data: [
    { month: '9月', count: 8, participation: 95, avgScore: 80.5 },
    { month: '10月', count: 10, participation: 92, avgScore: 82.3 },
    { month: '11月', count: 12, participation: 88, avgScore: 85.6 },
    { month: '12月', count: 10, participation: 90, avgScore: 83.2 },
    { month: '1月', count: 6, participation: 85, avgScore: 79.8 },
    { month: '2月', count: 4, participation: 78, avgScore: 81.5 },
    { month: '3月', count: 8, participation: 90, avgScore: 84.1 }
  ]
}

// 练习列表数据
export const practiceListData = [
  {
    id: 1,
    name: '第一周数学测验',
    publishTime: '2026-03-10 14:30',
    submitCount: 45,
    totalCount: 50,
    completion: 90,
    detail: practiceDetail1
  },
  {
    id: 2,
    name: '第二周数学测验',
    publishTime: '2026-03-17 14:30',
    submitCount: 42,
    totalCount: 50,
    completion: 84,
    detail: practiceDetail2
  },
  {
    id: 3,
    name: '函数专项练习',
    publishTime: '2026-03-05 10:00',
    submitCount: 48,
    totalCount: 50,
    completion: 96,
    detail: practiceDetail3
  }
]

// 校本卷列表数据
export const schoolPaperListData = [
  {
    id: 1,
    name: '校本卷 - 函数专题',
    publishTime: '2026-03-05 10:00',
    submitCount: 48,
    totalCount: 50,
    completion: 96,
    detail: schoolPaperDetail1
  },
  {
    id: 2,
    name: '校本卷 - 几何专题',
    publishTime: '2026-02-28 10:00',
    submitCount: 46,
    totalCount: 50,
    completion: 92,
    detail: schoolPaperDetail2
  },
  {
    id: 3,
    name: '校本卷 - 综合测试',
    publishTime: '2026-02-20 10:00',
    submitCount: 50,
    totalCount: 50,
    completion: 100,
    detail: schoolPaperDetail3
  }
]

// API函数
export const getPracticeDetail = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const item = practiceListData.find(p => p.id === id)
      resolve({ data: item ? item.detail : practiceDetail1 })
    }, 300)
  })
}

export const getSchoolPaperDetail = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const item = schoolPaperListData.find(p => p.id === id)
      resolve({ data: item ? item.detail : schoolPaperDetail1 })
    }, 300)
  })
}

export const getPracticeMonthly = (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: practiceMonthlyData })
    }, 300)
  })
}
