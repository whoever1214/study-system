export const teacherProfiles = [
  {
    userId: 2,
    username: 'teacher001',
    name: '张老师',
    school: '市第一中学',
    grade: '高三',
    subject: '数学',
    class: '高三(1)班',
  },
  {
    userId: 3,
    username: 'teacher002',
    name: '李老师',
    school: '市第一中学',
    grade: '高三',
    subject: '数学',
    class: '高三(2)班',
  },
]

export const classActivityData = [
  { rank: 1, class: '高三(1)班', onlineCount: 45, handCount: 12, practiceCount: 8, completion: 95 },
  { rank: 2, class: '高三(2)班', onlineCount: 42, handCount: 15, practiceCount: 7, completion: 88 },
  { rank: 3, class: '高三(3)班', onlineCount: 38, handCount: 18, practiceCount: 6, completion: 82 },
  { rank: 4, class: '高三(4)班', onlineCount: 35, handCount: 20, practiceCount: 5, completion: 78 },
  { rank: 5, class: '高三(5)班', onlineCount: 32, handCount: 22, practiceCount: 4, completion: 75 },
  { rank: 6, class: '高三(6)班', onlineCount: 28, handCount: 25, practiceCount: 3, completion: 68 },
]

const reportDetail1 = {
  classStats: { total: 50, avgScore: 82.5, maxScore: 98, minScore: 65, excellentRate: 35, passRate: 92 },
  weakPoints: [
    { name: '函数单调性', wrongCount: 12, errorRate: 24 },
    { name: '导数应用', wrongCount: 18, errorRate: 36 },
    { name: '不等式证明', wrongCount: 15, errorRate: 30 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '集合运算', accuracy: 92 },
    { no: 2, type: '填空题', topic: '函数图像', accuracy: 78 },
    { no: 3, type: '解答题', topic: '导数计算', accuracy: 65 },
    { no: 4, type: '选择题', topic: '三角函数', accuracy: 88 },
    { no: 5, type: '填空题', topic: '数列通项', accuracy: 72 },
    { no: 6, type: '解答题', topic: '不等式', accuracy: 58 },
  ],
  students: [
    { id: 1, name: '张三', score: 98, rank: 1, wrongQuestions: [6] },
    { id: 2, name: '李四', score: 95, rank: 2, wrongQuestions: [3, 6] },
    { id: 3, name: '王五', score: 92, rank: 3, wrongQuestions: [3] },
    { id: 4, name: '赵六', score: 88, rank: 4, wrongQuestions: [3, 5] },
    { id: 5, name: '钱七', score: 85, rank: 5, wrongQuestions: [2, 3] },
    { id: 6, name: '孙八', score: 82, rank: 6, wrongQuestions: [2, 3, 6] },
    { id: 7, name: '周九', score: 78, rank: 7, wrongQuestions: [2, 5, 6] },
    { id: 8, name: '吴十', score: 75, rank: 8, wrongQuestions: [3, 5, 6] },
    { id: 9, name: '郑一', score: 72, rank: 9, wrongQuestions: [2, 3, 5, 6] },
    { id: 10, name: '陈二', score: 68, rank: 10, wrongQuestions: [2, 3, 4, 6] },
  ],
}

const reportDetail2 = {
  classStats: { total: 50, avgScore: 78.3, maxScore: 95, minScore: 58, excellentRate: 28, passRate: 86 },
  weakPoints: [
    { name: '立体几何', wrongCount: 20, errorRate: 40 },
    { name: '空间向量', wrongCount: 16, errorRate: 32 },
    { name: '概率分布', wrongCount: 12, errorRate: 24 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '概率', accuracy: 85 },
    { no: 2, type: '填空题', topic: '统计', accuracy: 72 },
    { no: 3, type: '解答题', topic: '立体几何', accuracy: 55 },
    { no: 4, type: '选择题', topic: '向量', accuracy: 78 },
    { no: 5, type: '填空题', topic: '排列组合', accuracy: 68 },
    { no: 6, type: '解答题', topic: '空间向量', accuracy: 52 },
  ],
  students: [
    { id: 1, name: '张三', score: 95, rank: 1, wrongQuestions: [3, 6] },
    { id: 2, name: '李四', score: 90, rank: 2, wrongQuestions: [3] },
    { id: 3, name: '王五', score: 88, rank: 3, wrongQuestions: [3, 6] },
    { id: 4, name: '赵六', score: 82, rank: 4, wrongQuestions: [2, 3] },
    { id: 5, name: '钱七', score: 78, rank: 5, wrongQuestions: [3, 5] },
    { id: 6, name: '孙八', score: 75, rank: 6, wrongQuestions: [2, 3, 6] },
    { id: 7, name: '周九', score: 72, rank: 7, wrongQuestions: [3, 5, 6] },
    { id: 8, name: '吴十', score: 68, rank: 8, wrongQuestions: [2, 3, 5] },
    { id: 9, name: '郑一', score: 65, rank: 9, wrongQuestions: [3, 4, 6] },
    { id: 10, name: '陈二', score: 58, rank: 10, wrongQuestions: [2, 3, 5, 6] },
  ],
}

const reportDetail3 = {
  classStats: { total: 50, avgScore: 85.6, maxScore: 100, minScore: 68, excellentRate: 40, passRate: 94 },
  weakPoints: [
    { name: '阅读理解', wrongCount: 10, errorRate: 20 },
    { name: '写作表达', wrongCount: 8, errorRate: 16 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '语法', accuracy: 90 },
    { no: 2, type: '填空题', topic: '词汇', accuracy: 85 },
    { no: 3, type: '解答题', topic: '完形填空', accuracy: 78 },
    { no: 4, type: '选择题', topic: '阅读理解', accuracy: 72 },
    { no: 5, type: '填空题', topic: '短文改错', accuracy: 68 },
    { no: 6, type: '解答题', topic: '写作', accuracy: 65 },
  ],
  students: [
    { id: 1, name: '张小明', score: 100, rank: 1, wrongQuestions: [] },
    { id: 2, name: '李小红', score: 95, rank: 2, wrongQuestions: [6] },
    { id: 3, name: '王小华', score: 92, rank: 3, wrongQuestions: [4] },
    { id: 4, name: '赵小丽', score: 88, rank: 4, wrongQuestions: [4, 6] },
    { id: 5, name: '钱小强', score: 85, rank: 5, wrongQuestions: [5] },
    { id: 6, name: '孙小杰', score: 82, rank: 6, wrongQuestions: [4, 5] },
    { id: 7, name: '周小敏', score: 78, rank: 7, wrongQuestions: [4, 6] },
    { id: 8, name: '吴小宇', score: 75, rank: 8, wrongQuestions: [3, 4] },
    { id: 9, name: '郑小丹', score: 72, rank: 9, wrongQuestions: [4, 5, 6] },
    { id: 10, name: '陈小静', score: 68, rank: 10, wrongQuestions: [3, 4, 5, 6] },
  ],
}

const reportDetail4 = {
  classStats: { total: 48, avgScore: 76.8, maxScore: 92, minScore: 55, excellentRate: 25, passRate: 82 },
  weakPoints: [
    { name: '电磁学', wrongCount: 15, errorRate: 31 },
    { name: '光学', wrongCount: 12, errorRate: 25 },
    { name: '力学综合', wrongCount: 18, errorRate: 38 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '力学', accuracy: 88 },
    { no: 2, type: '填空题', topic: '运动学', accuracy: 75 },
    { no: 3, type: '解答题', topic: '电磁学', accuracy: 58 },
    { no: 4, type: '选择题', topic: '光学', accuracy: 70 },
    { no: 5, type: '填空题', topic: '热学', accuracy: 72 },
    { no: 6, type: '解答题', topic: '力学综合', accuracy: 52 },
  ],
  students: [
    { id: 1, name: '张物理', score: 92, rank: 1, wrongQuestions: [3] },
    { id: 2, name: '李力学', score: 88, rank: 2, wrongQuestions: [3, 6] },
    { id: 3, name: '王电磁', score: 85, rank: 3, wrongQuestions: [3] },
    { id: 4, name: '赵光学', score: 80, rank: 4, wrongQuestions: [3, 4] },
    { id: 5, name: '钱热学', score: 78, rank: 5, wrongQuestions: [3, 6] },
    { id: 6, name: '孙运动', score: 72, rank: 6, wrongQuestions: [2, 3] },
    { id: 7, name: '周向量', score: 68, rank: 7, wrongQuestions: [3, 4, 6] },
    { id: 8, name: '吴电场', score: 62, rank: 8, wrongQuestions: [3, 5, 6] },
    { id: 9, name: '郑磁场', score: 58, rank: 9, wrongQuestions: [2, 3, 4, 6] },
    { id: 10, name: '陈磁场', score: 55, rank: 10, wrongQuestions: [2, 3, 4, 5, 6] },
  ],
}

const reportDetail5 = {
  classStats: { total: 50, avgScore: 88.9, maxScore: 100, minScore: 72, excellentRate: 48, passRate: 96 },
  weakPoints: [
    { name: '化学实验', wrongCount: 6, errorRate: 12 },
    { name: '计算题', wrongCount: 5, errorRate: 10 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '元素周期表', accuracy: 95 },
    { no: 2, type: '填空题', topic: '化学键', accuracy: 90 },
    { no: 3, type: '解答题', topic: '化学反应', accuracy: 82 },
    { no: 4, type: '选择题', topic: '物质结构', accuracy: 88 },
    { no: 5, type: '填空题', topic: '化学实验', accuracy: 75 },
    { no: 6, type: '解答题', topic: '计算题', accuracy: 78 },
  ],
  students: [
    { id: 1, name: '张化学', score: 100, rank: 1, wrongQuestions: [] },
    { id: 2, name: '李元素', score: 96, rank: 2, wrongQuestions: [5] },
    { id: 3, name: '王分子', score: 93, rank: 3, wrongQuestions: [5] },
    { id: 4, name: '赵原子', score: 90, rank: 4, wrongQuestions: [] },
    { id: 5, name: '钱离子', score: 88, rank: 5, wrongQuestions: [6] },
    { id: 6, name: '孙电子', score: 85, rank: 6, wrongQuestions: [5, 6] },
    { id: 7, name: '周键能', score: 82, rank: 7, wrongQuestions: [3, 5] },
    { id: 8, name: '吴反应', score: 78, rank: 8, wrongQuestions: [5] },
    { id: 9, name: '郑实验', score: 75, rank: 9, wrongQuestions: [4, 5, 6] },
    { id: 10, name: '陈计算', score: 72, rank: 10, wrongQuestions: [3, 5, 6] },
  ],
}

export const examFilterOptions = {
  academicYears: ['2025-2026', '2024-2025', '2023-2024'],
  semesters: ['第一学期', '第二学期'],
  grades: ['高一', '高二', '高三'],
  classes: ['高三(1)班', '高三(2)班', '高三(3)班', '高三(4)班', '高三(5)班', '高三(6)班'],
  subjects: ['语文', '数学', '英语', '物理', '化学', '生物'],
  reportTypes: ['全部', '周考', '月考', '期中', '期末'],
}

export const examListData = [
  {
    id: 1,
    category: '周考',
    name: '第一周数学测验',
    examTime: '2026-03-10 14:00',
    generateTime: '2026-03-10 16:30',
    class: '高三(1)班',
    subject: '数学',
    status: '阅卷进行中',
    detail: reportDetail1,
  },
  {
    id: 2,
    category: '月考',
    name: '二月月考',
    examTime: '2026-02-28 09:00',
    generateTime: '2026-02-28 15:00',
    class: '高三(1)班',
    subject: '数学',
    status: '已结束',
    detail: reportDetail2,
  },
  {
    id: 3,
    category: '期中',
    name: '期中考试',
    examTime: '2026-01-15 08:00',
    generateTime: '2026-01-16 10:00',
    class: '高三(1)班',
    subject: '英语',
    status: '已结束',
    detail: reportDetail3,
  },
  {
    id: 4,
    category: '周考',
    name: '第二周数学测验',
    examTime: '2026-03-17 14:00',
    generateTime: '2026-03-17 16:00',
    class: '高三(2)班',
    subject: '物理',
    status: '阅卷进行中',
    detail: reportDetail4,
  },
  {
    id: 5,
    category: '期末',
    name: '期末考试',
    examTime: '2026-01-20 08:00',
    generateTime: '2026-01-22 10:00',
    class: '高三(1)班',
    subject: '化学',
    status: '已结束',
    detail: reportDetail5,
  },
]

export const examGradingData = {
  pending: [
    {
      id: 1,
      name: '第一周数学测验',
      examTime: '2026-03-10 14:00',
      subject: '数学',
      class: '高三(1)班',
      totalPapers: 45,
      gradedPapers: 32,
      status: '阅卷进行中',
    },
    {
      id: 2,
      name: '第二周数学测验',
      examTime: '2026-03-17 14:00',
      subject: '数学',
      class: '高三(2)班',
      totalPapers: 42,
      gradedPapers: 10,
      status: '阅卷进行中',
    },
  ],
  completed: [
    {
      id: 3,
      name: '二月月考',
      examTime: '2026-02-28 09:00',
      subject: '数学',
      class: '高三(1)班',
      totalPapers: 45,
      gradedPapers: 45,
      status: '已结束',
    },
    {
      id: 4,
      name: '期中考试',
      examTime: '2026-01-15 08:00',
      subject: '数学',
      class: '高三(1)班',
      totalPapers: 45,
      gradedPapers: 45,
      status: '已结束',
    },
  ],
}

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
    { name: '不等式证明', wrongCount: 15, errorRate: 30 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '集合运算', accuracy: 92 },
    { no: 2, type: '填空题', topic: '函数图像', accuracy: 78 },
    { no: 3, type: '解答题', topic: '导数计算', accuracy: 65 },
    { no: 4, type: '选择题', topic: '三角函数', accuracy: 88 },
    { no: 5, type: '填空题', topic: '数列通项', accuracy: 72 },
    { no: 6, type: '解答题', topic: '不等式', accuracy: 58 },
  ],
}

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
    { name: '概率分布', wrongCount: 12, errorRate: 24 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '概率', accuracy: 85 },
    { no: 2, type: '填空题', topic: '统计', accuracy: 72 },
    { no: 3, type: '解答题', topic: '立体几何', accuracy: 55 },
    { no: 4, type: '选择题', topic: '向量', accuracy: 78 },
    { no: 5, type: '填空题', topic: '排列组合', accuracy: 68 },
    { no: 6, type: '解答题', topic: '空间向量', accuracy: 52 },
  ],
}

const practiceDetail3 = {
  name: '函数专项练习',
  publishTime: '2026-03-05 10:00',
  submitCount: 48,
  totalCount: 50,
  completion: 96,
  classStats: { total: 50, avgScore: 88.6, maxScore: 100, minScore: 72, excellentRate: 48, passRate: 98 },
  weakPoints: [
    { name: '复合函数', wrongCount: 8, errorRate: 16 },
    { name: '抽象函数', wrongCount: 6, errorRate: 12 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '函数概念', accuracy: 96 },
    { no: 2, type: '填空题', topic: '函数定义域', accuracy: 90 },
    { no: 3, type: '解答题', topic: '函数单调性', accuracy: 82 },
    { no: 4, type: '选择题', topic: '函数奇偶性', accuracy: 94 },
    { no: 5, type: '填空题', topic: '函数周期性', accuracy: 86 },
    { no: 6, type: '解答题', topic: '函数图像', accuracy: 78 },
  ],
}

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
    { name: '抽象函数', wrongCount: 16, errorRate: 33 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '函数概念', accuracy: 94 },
    { no: 2, type: '填空题', topic: '函数定义域', accuracy: 86 },
    { no: 3, type: '解答题', topic: '函数单调性', accuracy: 74 },
    { no: 4, type: '选择题', topic: '函数奇偶性', accuracy: 90 },
    { no: 5, type: '填空题', topic: '函数周期性', accuracy: 78 },
    { no: 6, type: '解答题', topic: '函数图像', accuracy: 62 },
  ],
}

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
    { name: '二面角', wrongCount: 20, errorRate: 40 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '点线面', accuracy: 88 },
    { no: 2, type: '填空题', topic: '空间向量', accuracy: 72 },
    { no: 3, type: '解答题', topic: '线面关系', accuracy: 65 },
    { no: 4, type: '选择题', topic: '面面关系', accuracy: 80 },
    { no: 5, type: '填空题', topic: '二面角', accuracy: 58 },
    { no: 6, type: '解答题', topic: '空间几何', accuracy: 52 },
  ],
}

const schoolPaperDetail3 = {
  name: '校本卷 - 综合测试',
  publishTime: '2026-02-20 10:00',
  submitCount: 50,
  totalCount: 50,
  completion: 100,
  classStats: { total: 50, avgScore: 91.2, maxScore: 100, minScore: 78, excellentRate: 56, passRate: 100 },
  weakPoints: [
    { name: '导数综合', wrongCount: 5, errorRate: 10 },
    { name: '数列综合', wrongCount: 4, errorRate: 8 },
  ],
  questions: [
    { no: 1, type: '选择题', topic: '集合', accuracy: 98 },
    { no: 2, type: '填空题', topic: '函数', accuracy: 92 },
    { no: 3, type: '解答题', topic: '数列', accuracy: 86 },
    { no: 4, type: '选择题', topic: '三角', accuracy: 94 },
    { no: 5, type: '填空题', topic: '立体', accuracy: 88 },
    { no: 6, type: '解答题', topic: '导数', accuracy: 82 },
  ],
}

export const practiceMonthlyData = {
  months: ['9月', '10月', '11月', '12月', '1月', '2月', '3月'],
  data: [
    { month: '9月', count: 8, participation: 95, avgScore: 80.5 },
    { month: '10月', count: 10, participation: 92, avgScore: 82.3 },
    { month: '11月', count: 12, participation: 88, avgScore: 85.6 },
    { month: '12月', count: 10, participation: 90, avgScore: 83.2 },
    { month: '1月', count: 6, participation: 85, avgScore: 79.8 },
    { month: '2月', count: 4, participation: 78, avgScore: 81.5 },
    { month: '3月', count: 8, participation: 90, avgScore: 84.1 },
  ],
}

export const practiceListData = [
  {
    id: 1,
    name: '第一周数学测验',
    publishTime: '2026-03-10 14:30',
    submitCount: 45,
    totalCount: 50,
    completion: 90,
    detail: practiceDetail1,
  },
  {
    id: 2,
    name: '第二周数学测验',
    publishTime: '2026-03-17 14:30',
    submitCount: 42,
    totalCount: 50,
    completion: 84,
    detail: practiceDetail2,
  },
  {
    id: 3,
    name: '函数专项练习',
    publishTime: '2026-03-05 10:00',
    submitCount: 48,
    totalCount: 50,
    completion: 96,
    detail: practiceDetail3,
  },
]

export const schoolPaperListData = [
  {
    id: 1,
    name: '校本卷 - 函数专题',
    publishTime: '2026-03-05 10:00',
    submitCount: 48,
    totalCount: 50,
    completion: 96,
    detail: schoolPaperDetail1,
  },
  {
    id: 2,
    name: '校本卷 - 几何专题',
    publishTime: '2026-02-28 10:00',
    submitCount: 46,
    totalCount: 50,
    completion: 92,
    detail: schoolPaperDetail2,
  },
  {
    id: 3,
    name: '校本卷 - 综合测试',
    publishTime: '2026-02-20 10:00',
    submitCount: 50,
    totalCount: 50,
    completion: 100,
    detail: schoolPaperDetail3,
  },
]

export const homeworkReportData = [
  {
    id: 1,
    name: '课后作业 - 三角函数',
    grade: '高三',
    creator: '张老师',
    publishTime: '2026-03-10 10:00',
    subject: '数学',
    status: '已结束',
  },
  {
    id: 2,
    name: '校本作业 - 数列专题',
    grade: '高三',
    creator: '李老师',
    publishTime: '2026-03-08 14:00',
    subject: '数学',
    status: '已结束',
  },
  {
    id: 3,
    name: '课后作业 - 导数应用',
    grade: '高三',
    creator: '张老师',
    publishTime: '2026-03-05 09:00',
    subject: '数学',
    status: '已结束',
  },
  {
    id: 4,
    name: '周测作业 - 综合练习',
    grade: '高三',
    creator: '王老师',
    publishTime: '2026-03-01 15:00',
    subject: '数学',
    status: '已结束',
  },
]

export const homeworkPublishData = [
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
  {
    id: 4,
    name: '校本作业 - 专题突破',
    grade: '高三',
    subject: '数学',
    creator: '王老师',
    publishTime: '2026-03-08 16:00',
    type: '校本作业',
    status: '已发布',
  },
]

export const homeworkFilterOptions = {
  subjects: ['全部', '语文', '数学', '英语', '物理', '化学', '生物'],
  homeworkTypes: ['课后作业', '校本作业'],
  publishStatuses: ['全部', '待发布', '已发布', '草稿'],
}

export const findTeacherProfileByUserId = userId => {
  const id = Number(userId)
  return teacherProfiles.find(profile => profile.userId === id) || null
}

export const findTeacherProfileByUsername = username => {
  if (!username) {
    return null
  }

  return teacherProfiles.find(profile => profile.username === username) || null
}
