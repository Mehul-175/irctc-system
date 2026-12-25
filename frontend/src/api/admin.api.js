import client from './client'

const root = '/api/admins'

export const adminApi = {
  listStations: (params = {}) => client.get(`${root}/stations/station`, { params }).then((r) => r.data),
  getStation: (id) => client.get(`${root}/stations/station/${id}`).then((r) => r.data),
  createStation: (data) => client.post(`${root}/stations/station`, data).then((r) => r.data),
  listTrains: () => client.get(`${root}/trains/train`).then((r) => r.data),
  getTrain: (id) => client.get(`${root}/trains/train/${id}`).then((r) => r.data),
  createTrain: (data) => client.post(`${root}/trains/train`, data).then((r) => r.data),
  createRoute: (data) => client.post(`${root}/trains/route`, data).then((r) => r.data),
  listSchedules: (params = {}) => client.get(`${root}/schedules/schedule`, { params }).then((r) => r.data),
  createSchedule: (data) => client.post(`${root}/schedules/schedule`, data).then((r) => r.data),
  cancelSchedule: (id) => client.put(`${root}/schedules/schedule/${id}`).then((r) => r.data),
}
