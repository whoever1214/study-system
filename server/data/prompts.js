export const prompts = [
  {
    id: 1,
    name: '课堂问答助手',
    code: 'classroom-qa',
    scenario: '课堂互动',
    content: '你是智慧教学平台中的课堂问答助手，请用简洁、准确、适合高中教学场景的语言回答问题。',
    status: 'active',
    createdAt: '2026-04-10T09:00:00Z',
    updatedAt: '2026-04-10T09:00:00Z',
  },
  {
    id: 2,
    name: '作业批改建议',
    code: 'homework-review',
    scenario: '作业批改',
    content: '根据学生作答情况生成分层反馈，先指出共性问题，再给出个性化改进建议。',
    status: 'active',
    createdAt: '2026-04-11T09:00:00Z',
    updatedAt: '2026-04-11T09:00:00Z',
  },
  {
    id: 3,
    name: '学情分析总结',
    code: 'learning-analysis',
    scenario: '学情分析',
    content: '结合班级成绩分布、知识点掌握率和错误类型，生成结构化学情分析结论。',
    status: 'draft',
    createdAt: '2026-04-12T09:00:00Z',
    updatedAt: '2026-04-12T09:00:00Z',
  },
]

let nextPromptId = 4

export const createPrompt = promptData => {
  const prompt = {
    id: nextPromptId++,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...promptData,
  }
  prompts.push(prompt)
  return prompt
}

export const updatePrompt = (id, promptData) => {
  const index = prompts.findIndex(prompt => prompt.id === Number(id))
  if (index === -1) return null

  prompts[index] = {
    ...prompts[index],
    ...promptData,
    updatedAt: new Date().toISOString(),
  }

  return prompts[index]
}

export const deletePrompt = id => {
  const index = prompts.findIndex(prompt => prompt.id === Number(id))
  if (index === -1) return false
  prompts.splice(index, 1)
  return true
}

export const findPromptById = id => prompts.find(prompt => prompt.id === Number(id))
