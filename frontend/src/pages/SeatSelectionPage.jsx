import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { trainApi } from '../api/trainApi'
import { bookingApi } from '../api/bookingApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useBooking } from '../context/BookingContext'
import CoachVisualLayout from '../components/CoachVisualLayout'
import { BERTH_TYPE_LABELS, formatCurrency, formatDate } from '../utils/formatters'

export default function SeatSelectionPage() {
  const { trainId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const { setBookingDraft } = useBooking()

  const coachId = searchParams.get('coachId')
  const from = searchParams.get('from') || 'NDLS'
  const to = searchParams.get('to') || 'MMCT'
  const date = searchParams.get('date')

  const [seatMap, setSeatMap] = useState(null)
  const [selectedBerths, setSelectedBerths] = useState([])
  const [loading, setLoading] = useState(true)
  const [locking, setLocking] = useState(false)
  const [error, setError] = useState('')

  const loadSeatMap = async () => {
    if (!trainId || !coachId || !date) return
    setLoading(true)
    setError('')
    try {
      const data = await trainApi.getCoachSeatMap({
        trainId,
        coachId,
        date,
        from,
        to,
      })
      setSeatMap(data)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load coach seat map.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setSelectedBerths([])
    loadSeatMap()
  }, [trainId, coachId, date, from, to])

  const handleCoachSwitch = (newCoachId) => {
    setSearchParams({
      coachId: String(newCoachId),
      from,
      to,
      date,
    })
  }

  const handleToggleBerth = (berth) => {
    setError('')
    setSelectedBerths((prev) => {
      const exists = prev.some((b) => b.berthId === berth.berthId)
      if (exists) {
        return prev.filter((b) => b.berthId !== berth.berthId)
      }
      if (prev.length >= 6) {
        setError('You can select a maximum of 6 berths per booking.')
        return prev
      }
      return [...prev, berth]
    })
  }

  const handleProceedToCheckout = async () => {
    if (selectedBerths.length === 0) return

    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: location.pathname, search: location.search },
          notice: 'Please sign in to lock your selected berths and enter passenger details.',
        },
      })
      return
    }

    setLocking(true)
    setError('')
    try {
      const lockRes = await bookingApi.lockSeats({
        trainId: Number(trainId),
        coachId: Number(coachId),
        journeyDate: date,
        fromStationCode: from,
        toStationCode: to,
        berthIds: selectedBerths.map((b) => b.berthId),
      })

      setBookingDraft({
        trainId: Number(trainId),
        trainNumber: seatMap.trainNumber,
        trainName: seatMap.trainName,
        coachId: Number(coachId),
        coachCode: seatMap.coachCode,
        classCode: seatMap.classCode,
        className: seatMap.className,
        journeyDate: date,
        fromStationCode: seatMap.fromStationCode,
        fromStationName: seatMap.fromStationName,
        toStationCode: seatMap.toStationCode,
        toStationName: seatMap.toStationName,
        farePerSeat: seatMap.farePerSeat,
        selectedBerths,
        lockToken: lockRes.lockToken,
        expiresAt: lockRes.expiresAt,
      })

      navigate('/checkout')
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not lock selected seats. Please refresh and try again.'))
      loadSeatMap()
    } finally {
      setLocking(false)
    }
  }

  const totalFare = selectedBerths.reduce((sum, b) => sum + Number(b.fare || 0), 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => navigate(`/search?from=${from}&to=${to}&date=${date}`)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-950"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Search Results
        </button>

        <button
          type="button"
          onClick={loadSeatMap}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Seat Map
        </button>
      </div>

      {seatMap && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold">
                  {seatMap.trainNumber}
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950">
                  {seatMap.trainName}
                </h1>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                {seatMap.fromStationName} ({seatMap.fromStationCode}) → {seatMap.toStationName} (
                {seatMap.toStationCode}) • <span className="font-semibold">{formatDate(seatMap.journeyDate)}</span>
              </p>
            </div>
            <div className="text-left md:text-right">
              <div className="text-xs uppercase font-semibold text-slate-400">Fare per Berth</div>
              <div className="text-2xl font-extrabold text-navy-900">
                {formatCurrency(seatMap.farePerSeat)}
              </div>
            </div>
          </div>

          {/* Coach Tabs */}
          <div className="pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Select Coach
            </div>
            <div className="flex flex-wrap gap-2.5">
              {seatMap.availableCoaches.map((c) => {
                const isActive = c.coachId === seatMap.coachId
                return (
                  <button
                    key={c.coachId}
                    type="button"
                    onClick={() => handleCoachSwitch(c.coachId)}
                    className={`px-4 py-2.5 rounded-xl border text-left transition-all ${
                      isActive
                        ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-navy-300'
                    }`}
                  >
                    <div className="text-sm font-extrabold">
                      {c.coachCode} <span className="font-normal opacity-80">({c.classCode})</span>
                    </div>
                    <div
                      className={`text-[11px] font-semibold ${
                        isActive
                          ? 'text-sky-300'
                          : c.availableBerths > 0
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {c.availableBerths} avl • {formatCurrency(c.farePerSeat)}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Visual Berth Map */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-16 flex flex-col items-center justify-center">
              <div className="w-9 h-9 border-4 border-navy-200 border-t-navy-700 rounded-full animate-spin mb-3" />
              <p className="text-sm text-slate-500 font-medium">Loading live coach berth layout...</p>
            </div>
          ) : (
            <CoachVisualLayout
              seatMap={seatMap}
              selectedBerthIds={selectedBerths.map((b) => b.berthId)}
              onToggleBerth={handleToggleBerth}
            />
          )}
        </div>

        {/* Sticky Booking Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-navy-950">Selected Berths</h2>
                <p className="text-xs text-slate-500">Click green berths on the map (max 6)</p>
              </div>
              {selectedBerths.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedBerths([])}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            {selectedBerths.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No berths selected yet. Tap any green available berth in the coach diagram.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {selectedBerths.map((berth) => (
                  <div
                    key={berth.berthId}
                    className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-navy-950">
                        {seatMap?.coachCode}-{berth.berthLabel} ({berth.berthType})
                      </div>
                      <div className="text-xs text-slate-600">
                        {BERTH_TYPE_LABELS[berth.berthType]}
                        {berth.window ? ' • Window' : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy-900">
                        {formatCurrency(berth.fare)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleBerth(berth)}
                        className="text-xs text-slate-400 hover:text-rose-600 font-bold px-1"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Passengers</span>
                <span className="font-semibold text-slate-900">{selectedBerths.length}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-navy-950">
                <span>Total Simulated Fare</span>
                <span>{formatCurrency(totalFare)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedBerths.length === 0 || locking}
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              {locking ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Locking Selected Berths...
                </>
              ) : isAuthenticated ? (
                <>
                  <Lock className="w-4 h-4" />
                  Proceed to Passenger Details
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Sign In to Lock &amp; Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
