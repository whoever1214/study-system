export const reportFilterOptions = {
  academicYears: ['2025-2026', '2024-2025'],
  subjects: ['全部', '语文', '数学', '英语', '物理', '化学']
}

export const reportListData = [
  {
    id: 1,
    examName: '高三上学期第二次月考',
    subject: '数学',
    examTime: '2026-03-18 09:00',
    score: 122,
    scoreRate: '班级前 15%',
    status: '已出报告',
    summary: '函数与数列表现稳定，导数综合题仍有提升空间。'
  },
  {
    id: 2,
    examName: '高三上学期英语周测',
    subject: '英语',
    examTime: '2026-03-12 14:30',
    score: 108,
    scoreRate: '班级前 30%',
    status: '已出报告',
    summary: '阅读理解提升明显，写作表达失分较多。'
  },
  {
    id: 3,
    examName: '高三物理专题测验',
    subject: '物理',
    examTime: '2026-03-05 10:00',
    score: 76,
    scoreRate: '班级前 45%',
    status: '待发布',
    summary: '报告待发布，后续将补充原始分与题目解析入口。'
  }
]

export const reportDetailData = {
  1: {
    id: 1,
    examName: '高三上学期第二次月考',
    subject: '数学',
    examTime: '2026-03-18 09:00',
    score: 122,
    scoreRate: '班级前 15%',
    status: '已出报告',
    summary: '函数与数列表现稳定，导数综合题仍有提升空间。',
    originalScore: {
      total: 150,
      objective: 68,
      subjective: 54
    },
    analysisHighlights: [
      '选择题整体正确率较高，基础知识掌握稳定。',
      '导数综合压轴题步骤得分偏少，建议回看函数单调性与极值综合。',
      '数列与解析几何模块表现稳定，可继续维持训练节奏。'
    ],
    weakPoints: ['导数综合', '分类讨论'],
    nextActions: ['查看试题解析', '进入错题本复盘本次考试错题']
  },
  2: {
    id: 2,
    examName: '高三上学期英语周测',
    subject: '英语',
    examTime: '2026-03-12 14:30',
    score: 108,
    scoreRate: '班级前 30%',
    status: '已出报告',
    summary: '阅读理解提升明显，写作表达失分较多。',
    originalScore: {
      total: 150,
      objective: 72,
      subjective: 36
    },
    analysisHighlights: [
      '阅读理解稳定提升，长难句处理能力增强。',
      '完形填空失分主要集中在上下文逻辑衔接。',
      '书面表达内容完整，但句式变化与高级表达不足。'
    ],
    weakPoints: ['书面表达', '逻辑衔接'],
    nextActions: ['查看试题解析', '进入错题本复盘英语错题']
  },
  3: {
    id: 3,
    examName: '高三物理专题测验',
    subject: '物理',
    examTime: '2026-03-05 10:00',
    score: 76,
    scoreRate: '班级前 45%',
    status: '待发布',
    summary: '报告待发布，后续将补充原始分与题目解析入口。',
    originalScore: {
      total: 100,
      objective: 0,
      subjective: 0
    },
    analysisHighlights: ['当前报告尚未发布，暂时无法查看详细分析。'],
    weakPoints: ['待发布'],
    nextActions: ['等待报告发布']
  }
}

export const questionAnalysisData = {
  1: {
    reportId: 1,
    examName: '高三上学期第二次月考',
    subject: '数学',
    questions: [
      {
        id: 1,
        no: 1,
        type: '选择题',
        title: '函数定义域判断',
        knowledgePoint: '函数定义域',
        accuracy: 92,
        status: '已完成',
        analysis: '该题主要考查基础定义域判断，关键是识别根号与分母限制。',
        originalQuestion: {
          stem: '已知函数 f(x)=√(x-1)/(x+2)，求其定义域。',
          answer: 'x ≥ 1 且 x ≠ -2，因此定义域为 [1, +∞)。',
          reviewHint: '先判断根号内部非负，再判断分母不为 0。'
        },
        addedToReview: false
      },
      {
        id: 2,
        no: 12,
        type: '填空题',
        title: '导数与极值综合',
        knowledgePoint: '导数综合',
        accuracy: 58,
        status: '需复盘',
        analysis: '失分集中在分类讨论不完整，建议回看极值点与单调区间关系。',
        originalQuestion: {
          stem: '已知函数 f(x)=x³-3ax²+3x，讨论其极值点个数。',
          answer: '先求导 f\'(x)=3x²-6ax+3，再由判别式与导函数零点讨论。',
          reviewHint: '把导函数看成一元二次函数，再做参数分类。'
        },
        addedToReview: false
      },
      {
        id: 3,
        no: 18,
        type: '解答题',
        title: '数列与不等式证明',
        knowledgePoint: '数列综合',
        accuracy: 67,
        status: '待练习',
        analysis: '步骤分较多，建议先拆分证明结构，再补典型题训练。',
        originalQuestion: {
          stem: '设数列 {an} 满足递推关系，证明其前 n 项和满足给定不等式。',
          answer: '先求通项，再用裂项或放缩证明目标不等式。',
          reviewHint: '优先拆出“通项 + 求和 + 不等式处理”三步。'
        },
        addedToReview: false
      }
    ]
  },
  2: {
    reportId: 2,
    examName: '高三上学期英语周测',
    subject: '英语',
    questions: [
      {
        id: 1,
        no: 5,
        type: '阅读理解',
        title: '主旨理解题',
        knowledgePoint: '阅读理解',
        accuracy: 86,
        status: '已完成',
        analysis: '整体阅读判断正确，注意选项干扰项的绝对化表达。',
        originalQuestion: {
          stem: 'What is the main idea of the passage?',
          answer: 'The passage mainly discusses how habits shape long-term learning efficiency.',
          reviewHint: '先抓每段主题句，再总结全文主线。'
        },
        addedToReview: false
      },
      {
        id: 2,
        no: 19,
        type: '书面表达',
        title: '应用文写作',
        knowledgePoint: '书面表达',
        accuracy: 61,
        status: '需复盘',
        analysis: '表达基本完整，但句式单一，建议整理常用连接词与高级句型。',
        originalQuestion: {
          stem: 'Write an email to invite your foreign teacher to attend the school art festival.',
          answer: '内容应包含邀请目的、时间地点与活动亮点，并注意礼貌结尾。',
          reviewHint: '先搭建邀请信模板，再补充具体活动信息。'
        },
        addedToReview: false
      }
    ]
  },
  3: {
    reportId: 3,
    examName: '高三物理专题测验',
    subject: '物理',
    questions: []
  }
}
