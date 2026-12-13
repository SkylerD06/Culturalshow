import axios from 'axios'

const TOKEN_KEY = 'feiwu_token'

const http = axios.create({
  baseURL: '/api',
  timeout: 15000
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => {
    const data = response.data
    if (data.code === 401) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('feiwu_admin')
      if (location.hash.indexOf('/login') === -1) location.hash = '#/login'
    }
    return data
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('feiwu_admin')
      if (location.hash.indexOf('/login') === -1) location.hash = '#/login'
      return { code: 401, msg: '登录已失效，请重新登录', data: null }
    }
    return { code: 500, msg: '网络异常，请检查后端服务是否启动', data: null }
  }
)

export const TOKEN = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
}

// 管理端接口
export const login = (payload) => http.post('/admin/login', payload)
export const logout = () => http.post('/admin/logout')

// 分类
export const getCategoryList = () => http.get('/category')
export const addCategory = (payload) => http.post('/category', payload)
export const updateCategory = (id, payload) => http.put(`/category/${id}`, payload)
export const deleteCategory = (id) => http.delete(`/category/${id}`)

// 非遗项目
export const getFeiwuList = (params) => http.get('/feiwu/admin', { params })
export const addFeiwu = (payload) => http.post('/feiwu', payload)
export const updateFeiwu = (id, payload) => http.put(`/feiwu/${id}`, payload)
export const deleteFeiwu = (id) => http.delete(`/feiwu/${id}`)

// 图片上传
export const uploadImage = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return http.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
