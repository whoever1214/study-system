const TOKEN_KEY = 'admin_token'
const USER_KEY = 'admin_user'

export const getToken = () => localStorage.getItem(TOKEN_KEY)

export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)

export const removeToken = () => localStorage.removeItem(TOKEN_KEY)

export const getUser = () => {
  const userStr = localStorage.getItem(USER_KEY)
  return userStr ? JSON.parse(userStr) : null
}

export const setUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user))

export const removeUser = () => localStorage.removeItem(USER_KEY)

export const clearAuth = () => {
  removeToken()
  removeUser()
}
