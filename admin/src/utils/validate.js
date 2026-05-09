export const validateEmail = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入邮箱'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('请输入有效的邮箱地址'))
  } else {
    callback()
  }
}

export const validatePhone = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入有效的手机号'))
  } else {
    callback()
  }
}

export const validateRequired = (message = '此项为必填项') => {
  return { required: true, message, trigger: 'blur' }
}

export const validateUrl = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入URL'))
  } else if (!/^https?:\/\/.+/.test(value)) {
    callback(new Error('请输入有效的URL地址'))
  } else {
    callback()
  }
}
