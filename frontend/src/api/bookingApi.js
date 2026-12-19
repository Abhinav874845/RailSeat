import apiClient from './client'

export const bookingApi = {
  lockSeats: async (payload) => {
    const { data } = await apiClient.post('/seat-locks', payload)
    return data
  },
  releaseLocks: async (lockToken) => {
    await apiClient.delete(`/seat-locks/${lockToken}`)
  },
  createBooking: async (payload) => {
    const { data } = await apiClient.post('/bookings', payload)
    return data
  },
  getMyBookings: async () => {
    const { data } = await apiClient.get('/bookings/my')
    return data
  },
  getByPnr: async (pnr) => {
    const { data } = await apiClient.get(`/bookings/pnr/${encodeURIComponent(pnr)}`)
    return data
  },
  cancelBooking: async (pnr) => {
    const { data } = await apiClient.post(`/bookings/${encodeURIComponent(pnr)}/cancel`)
    return data
  },
}
