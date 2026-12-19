import apiClient from './client'

export const trainApi = {
  getStations: async (query = '') => {
    const { data } = await apiClient.get('/stations', {
      params: query ? { q: query } : {},
    })
    return data
  },
  searchTrains: async ({ from, to, date }) => {
    const { data } = await apiClient.get('/trains/search', {
      params: { from, to, date },
    })
    return data
  },
  getTrainDetail: async (trainId) => {
    const { data } = await apiClient.get(`/trains/${trainId}`)
    return data
  },
  getCoaches: async ({ trainId, classCode, date, from, to }) => {
    const { data } = await apiClient.get(`/trains/${trainId}/coaches`, {
      params: { classCode, date, from, to },
    })
    return data
  },
  getCoachSeatMap: async ({ trainId, coachId, date, from, to }) => {
    const { data } = await apiClient.get(`/trains/${trainId}/coaches/${coachId}/seats`, {
      params: { date, from, to },
    })
    return data
  },
}
