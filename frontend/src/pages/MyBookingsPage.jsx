import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Eye, Ticket, TrainFront, XCircle } from 'lucide-react'
import { bookingApi } from '../api/bookingApi'
import { extractErrorMessage } from '../api/client'
import { formatCurrency, formatDate } from '../utils/formatters'

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [cancellingPnr, setCancellingPnr] = useState(null)

  const loadBookings = () => {
    setLoading(true)
    setError('')
    bookingApi
      .getMyBookings()
      .then(setBookings)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load your bookings.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadBookings()
  }, [])

  const handleCancel = async (pnr) => {
    if (!window.confirm(`Cancel booking ${pnr}? Berths will be released immediately.`)) {
      return
    }
    setCancellingPnr(pnr)
    setError('')
    try {
      const updated = await bookingApi.cancelBooking(pnr)
      setBookings((prev) => prev.map((b) => (b.pnr === pnr ? updated : b)))
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to cancel booking.'))
    } finally {
      setCancellingPnr(null)
    }
  }

  const filtered = bookings.filter((b) => filter === 'ALL' || b.bookingStatus === filter)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">My Bookings</h1>
          <p className="text-sm text-slate-600">
            View PNR tickets, inspect assigned berths, or cancel simulated reservations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'CONFIRMED', 'CANCELLED'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                filter === tab
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-navy-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-navy-950">No Bookings Found</h3>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            Search trains and visually select your favorite berth to make a simulated booking.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
          >
            Search Trains
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const isConfirmed = b.bookingStatus === 'CONFIRMED'
            return (
              <div
                key={b.pnr}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-1 rounded-lg bg-navy-950 text-white text-xs font-extrabold tracking-wider">
                      PNR: {b.pnr}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        isConfirmed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {b.bookingStatus}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {formatDate(b.journeyDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-base font-bold text-navy-950">
                    <TrainFront className="w-4 h-4 text-navy-700" />
                    {b.trainNumber} — {b.trainName}
                  </div>

                  <div className="text-sm text-slate-600">
                    {b.fromStationName} ({b.fromStationCode}) → {b.toStationName} ({b.toStationCode}) •{' '}
                    <span className="font-semibold text-navy-800">
                      Coach {b.coachCode} ({b.classCode})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {b.passengers.map((p) => (
                      <span
                        key={p.id}
                        className="text-xs bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg font-medium text-slate-700"
                      >
                        {p.passengerName} • Berth {p.berthLabel} ({p.berthType})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 shrink-0">
                  <div className="text-right">
                    <div className="text-xs text-slate-400 font-semibold">Total Fare</div>
                    <div className="text-xl font-extrabold text-navy-950">
                      {formatCurrency(b.totalFare)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/booking/confirmation/${b.pnr}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Ticket
                    </Link>

                    {isConfirmed && (
                      <button
                        type="button"
                        disabled={cancellingPnr === b.pnr}
                        onClick={() => handleCancel(b.pnr)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {cancellingPnr === b.pnr ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
