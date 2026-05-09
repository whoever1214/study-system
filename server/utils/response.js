const res = (res, data = null, message = '操作成功') => {
  res.json({ code: 200, message, data })
}

const error = (res, message = '操作失败', code = 400) => {
  res.status(code).json({ code, message })
}

const unauthorized = (res, message = '未登录或登录已过期') => {
  res.status(401).json({ code: 401, message })
}

const forbidden = (res, message = '没有权限') => {
  res.status(403).json({ code: 403, message })
}

const notFound = (res, message = '资源不存在') => {
  res.status(404).json({ code: 404, message })
}

export { res, error, unauthorized, forbidden, notFound }
