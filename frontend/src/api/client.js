import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('railseat_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data
  if (data?.fieldErrors) {
    const firstFieldMsg = Object.values(data.fieldErrors)[0]
    if (firstFieldMsg) return firstFieldMsg
  }
  if (data?.message) return data.message
  if (err?.message) return err.message
  return fallback
}

export default apiClient
