import { useEffect, useState } from 'react'
import { AlertCircle, ShieldCheck, Ticket, TrainFront, Wallet } from 'lucide-react'
import { adminApi } from '../api/adminApi'
import { extractErrorMessage } from '../api/client'
import { formatCurrency, formatDate } from '../utils/formatters'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [trains, setTrains] = useState([])
  const [bookings, setBookings] = useState([])
  const [tab, setTab] = useState('trains')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [s, t, b] = await Promise.all([
        adminApi.getStats(),
        adminApi.getTrains(),
        adminApi.getBookings(),
      ])
      setStats(s)
      setTrains(t)
      setBookings(b)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load admin dashboard.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleToggleTrain = async (train) => {
    try {
      const updated = await adminApi.toggleTrainActive(train.id, !train.active)
      setTrains((prev) => prev.map((t) => (t.id === train.id ? updated : t)))
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not update train status.'))
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-navy-200 border-t-navy-700 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-navy-700" />
            Admin Operations Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Monitor simulated railway fleet, active status, and platform bookings.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="text-xs font-bold uppercase text-slate-400">Stations &amp; Trains</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-navy-950">{stats.totalTrains}</span>
              <span className="text-xs text-slate-500">trains / {stats.totalStations} stations</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="text-xs font-bold uppercase text-slate-400">Confirmed Bookings</div>
            <div className="mt-2 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-emerald-600" />
              <span className="text-3xl font-extrabold text-emerald-700">
                {stats.confirmedBookings}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="text-xs font-bold uppercase text-slate-400">Cancelled Bookings</div>
            <div className="mt-2 text-3xl font-extrabold text-rose-600">
              {stats.cancelledBookings}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="text-xs font-bold uppercase text-slate-400">Simulated Revenue</div>
            <div className="mt-2 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-navy-700" />
              <span className="text-2xl font-extrabold text-navy-950">
                {formatCurrency(stats.simulatedRevenue)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('trains')}
          className={`px-4 py-2 rounded-xl text-sm font-bold border ${
            tab === 'trains'
              ? 'bg-navy-900 text-white border-navy-900'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          Trains ({trains.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`px-4 py-2 rounded-xl text-sm font-bold border ${
            tab === 'bookings'
              ? 'bg-navy-900 text-white border-navy-900'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          All Bookings ({bookings.length})
        </button>
      </div>

      {tab === 'trains' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Train</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Coaches</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trains.map((t) => {
                  const origin = t.routes[0]?.stationCode
                  const dest = t.routes[t.routes.length - 1]?.stationCode
                  return (
                    <tr key={t.id}>
                      <td className="py-3 px-4 font-bold text-navy-950 flex items-center gap-2">
                        <TrainFront className="w-4 h-4 text-navy-600" />
                        {t.trainNumber} — {t.name}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-600">
                        {t.trainType}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {origin} → {dest} ({t.routes.length} stops)
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {t.coaches.map((c) => c.coachCode).join(', ')}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            t.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {t.active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleTrain(t)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50"
                        >
                          {t.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">PNR</th>
                  <th className="py-3 px-4">Train &amp; Segment</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Coach / Berths</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Fare</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.pnr}>
                    <td className="py-3 px-4 font-extrabold text-navy-900">{b.pnr}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-navy-950">
                        {b.trainNumber} {b.trainName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {b.fromStationCode} → {b.toStationCode}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{formatDate(b.journeyDate)}</td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                      {b.coachCode}: {b.passengers.map((p) => p.berthLabel).join(', ')}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          b.bookingStatus === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold">{formatCurrency(b.totalFare)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
