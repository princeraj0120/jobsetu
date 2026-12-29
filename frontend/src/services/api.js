import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Attach the login token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jobsetu_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Turn backend errors into a simple readable message
export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Something went wrong. Please try again.'

export default api