// 用户Mock数据
export const userInfo = {
  name: '张老师',
  school: '市第一中学',
  grade: '高三',
  subject: '数学',
  class: '高三(1)班'
}

// 用户信息选项
export const userOptions = {
  grades: ['高一', '高二', '高三'],
  subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '政治', '历史', '地理']
}

// 获取用户信息
export const getUserInfo = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ ...userInfo })
    }, 300)
  })
}
