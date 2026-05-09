export const errorBookFilterOptions = {
  subjects: ['全部', '语文', '数学', '英语', '物理', '化学'],
  sources: ['全部', '考试', '作业', '练习']
}

export const errorQuestionListData = [
  {
    id: 1,
    questionId: 2,
    reportId: 1,
    subject: '数学',
    sourceType: '考试',
    sourceName: '高三上学期第二次月考',
    questionTitle: '导数综合应用题',
    knowledgePoint: '导数与函数单调性',
    wrongTime: '2026-03-18',
    masteryStatus: '需复盘',
    suggestion: '建议先回看极值判断，再做同类压轴题训练。'
  },
  {
    id: 2,
    questionId: 2,
    reportId: 2,
    subject: '英语',
    sourceType: '作业',
    sourceName: '英语写作训练 03',
    questionTitle: '应用文写作表达',
    knowledgePoint: '书面表达',
    wrongTime: '2026-03-14',
    masteryStatus: '需复盘',
    suggestion: '重点复盘连接词和句式多样性，建议先做范文对照。'
  },
  {
    id: 3,
    questionId: null,
    reportId: 3,
    subject: '物理',
    sourceType: '练习',
    sourceName: '力学专题练习',
    questionTitle: '受力分析与牛顿第二定律',
    knowledgePoint: '力学综合',
    wrongTime: '2026-03-10',
    masteryStatus: '已完成',
    suggestion: '已完成一次复盘，可以继续做同类题巩固。'
  }
]
