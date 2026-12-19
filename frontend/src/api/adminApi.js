import apiClient from './client'

export const adminApi = {
  getStats: async () => {
    const { data } = await apiClient.get('/admin/stats')
    return data
  },
  getTrains: async () => {
    const { data } = await apiClient.get('/admin/trains')
    return data
  },
  toggleTrainActive: async (trainId, active) => {
    const { data } = await apiClient.patch(`/admin/trains/${trainId}/active`, null, {
      params: { active },
    })
    return data
  },
  getBookings: async () => {
    const { data } = await apiClient.get('/admin/bookings')
    return data
  },
  updateBerthStatus: async (berthId, operationalStatus) => {
    await apiClient.patch(`/admin/berths/${berthId}/status`, { operationalStatus })
  },
}
