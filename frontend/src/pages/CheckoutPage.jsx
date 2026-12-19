import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  ShieldAlert,
  UserCheck,
} from 'lucide-react'
import { bookingApi } from '../api/bookingApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useBooking } from '../context/BookingContext'
import { BERTH_TYPE_LABELS, formatCurrency, formatDate } from '../utils/formatters'

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'Simulated UPI', hint: 'Instant virtual UPI approval' },
  { id: 'CARD', label: 'Simulated Debit / Credit Card', hint: 'Mock card gateway' },
  { id: 'NETBANKING', label: 'Simulated NetBanking', hint: 'Mock bank portal' },
  { id: 'WALLET', label: 'RailSeat Demo Wallet', hint: 'Instant academic credits' },
]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { bookingDraft, clearDraft, setLatestBooking } = useBooking()

  const [passengers, setPassengers] = useState([])
  const [contactEmail, setContactEmail] = useState(user?.email || '')
  const [contactPhone, setContactPhone] = useState(user?.phone || '9876543210')
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(600)

  useEffect(() => {
    if (!bookingDraft) {
      navigate('/', { replace: true })
      return
    }
    setPassengers(
      bookingDraft.selectedBerths.map((berth, idx) => ({
        berthId: berth.berthId,
        berthLabel: berth.berthLabel,
        berthType: berth.berthType,
        fare: berth.fare,
        passengerName: idx === 0 && user?.fullName ? user.fullName : '',
        age: idx === 0 ? '25' : '',
        gender: 'MALE',
      }))
    )
    if (bookingDraft.expiresAt) {
      const diffSec = Math.max(
        0,
        Math.floor((new Date(bookingDraft.expiresAt).getTime() - Date.now()) / 1000)
      )
      setSecondsLeft(diffSec)
    }
  }, [bookingDraft, user, navigate])

  useEffect(() => {
    if (!bookingDraft) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [bookingDraft])

  if (!bookingDraft) return null

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p))
    )
  }

  const handleReleaseAndBack = async () => {
    if (bookingDraft.lockToken) {
      try {
        await bookingApi.releaseLocks(bookingDraft.lockToken)
      } catch {
        // Ignore cleanup errors when returning
      }
    }
    clearDraft()
    navigate(
      `/trains/${bookingDraft.trainId}/seats?coachId=${bookingDraft.coachId}&from=${bookingDraft.fromStationCode}&to=${bookingDraft.toStationCode}&date=${bookingDraft.journeyDate}`
    )
  }

  const handleConfirmBooking = async (e) => {
    e.preventDefault()
    setError('')

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i]
      if (!p.passengerName.trim() || p.passengerName.trim().length < 2) {
        setError(`Please enter a valid full name for Passenger ${i + 1}.`)
        return
      }
      const ageNum = Number(p.age)
      if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
        setError(`Please enter a valid age (1–120) for Passenger ${i + 1}.`)
        return
      }
    }

    if (!/^[0-9]{10}$/.test(contactPhone.trim())) {
      setError('Contact phone number must be exactly 10 digits.')
      return
    }

    setSubmitting(true)
    try {
      const booking = await bookingApi.createBooking({
        trainId: bookingDraft.trainId,
        coachId: bookingDraft.coachId,
        journeyDate: bookingDraft.journeyDate,
        fromStationCode: bookingDraft.fromStationCode,
        toStationCode: bookingDraft.toStationCode,
        lockToken: bookingDraft.lockToken,
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        paymentMethod,
        simulatePaymentFailure: simulateFailure,
        passengers: passengers.map((p) => ({
          berthId: p.berthId,
          passengerName: p.passengerName.trim(),
          age: Number(p.age),
          gender: p.gender,
        })),
      })

      setLatestBooking(booking)
      clearDraft()
      navigate(`/booking/confirmation/${booking.pnr}`)
    } catch (err) {
      setError(extractErrorMessage(err, 'Booking failed. Please review your details and try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  const mins = Math.floor(secondsLeft / 60)
  const secs = (secondsLeft % 60).toString().padStart(2, '0')
  const totalFare = bookingDraft.selectedBerths.reduce((sum, b) => sum + Number(b.fare || 0), 0)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={handleReleaseAndBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-950"
        >
          <ArrowLeft className="w-4 h-4" />
          Release Lock &amp; Change Berths
        </button>

        <div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border ${
            secondsLeft > 60
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          {secondsLeft > 0
            ? `Berths Locked: ${mins}:${secs} remaining`
            : 'Seat lock expired — re-verify availability on submit'}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
          <div>
            <div className="font-bold">Payment / Booking Error</div>
            <div>{error}</div>
          </div>
        </div>
      )}

      <form onSubmit={handleConfirmBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Passenger Forms */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <UserCheck className="w-5 h-5 text-navy-700" />
              <h1 className="text-xl font-extrabold text-navy-950">Passenger Details</h1>
            </div>

            {passengers.map((p, index) => (
              <div
                key={p.berthId}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-navy-900">
                    Passenger {index + 1} • Coach {bookingDraft.coachCode} Berth {p.berthLabel} (
                    {p.berthType})
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {BERTH_TYPE_LABELS[p.berthType]} • {formatCurrency(p.fare)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={p.passengerName}
                      onChange={(e) => updatePassenger(index, 'passengerName', e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Age</label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      required
                      value={p.age}
                      onChange={(e) => updatePassenger(index, 'age', e.target.value)}
                      placeholder="24"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Gender
                    </label>
                    <select
                      value={p.gender}
                      onChange={(e) => updatePassenger(index, 'gender', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ticket Email
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Mobile Number (10 digits)
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                />
              </div>
            </div>
          </div>

          {/* Simulated Payment Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-navy-700" />
                <h2 className="text-lg font-extrabold text-navy-950">Simulated Payment</h2>
              </div>
              <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                No Real Money Charged
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    paymentMethod === m.id
                      ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-navy-300'
                  }`}
                >
                  <div className="text-sm font-bold">{m.label}</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      paymentMethod === m.id ? 'text-navy-200' : 'text-slate-500'
                    }`}
                  >
                    {m.hint}
                  </div>
                </button>
              ))}
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="mt-1 rounded border-amber-400 text-navy-900 focus:ring-navy-500"
              />
              <span className="text-xs text-amber-900">
                <strong className="inline-flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> Test Simulated Payment Failure:
                </strong>{' '}
                Check this to verify that RailSeat never shows fake success when payment is declined.
              </span>
            </label>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-lg font-extrabold text-navy-950 border-b border-slate-100 pb-3">
            Journey Summary
          </h3>
          <div className="space-y-1.5 text-sm">
            <div className="font-bold text-navy-900">
              {bookingDraft.trainNumber} — {bookingDraft.trainName}
            </div>
            <div className="text-slate-600">
              {bookingDraft.fromStationCode} → {bookingDraft.toStationCode}
            </div>
            <div className="text-slate-600">{formatDate(bookingDraft.journeyDate)}</div>
            <div className="text-xs font-semibold text-navy-700">
              Coach {bookingDraft.coachCode} ({bookingDraft.className})
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Berths ({bookingDraft.selectedBerths.length})</span>
              <span className="font-semibold">
                {bookingDraft.selectedBerths.map((b) => b.berthLabel).join(', ')}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-navy-950 pt-2 border-t border-slate-100">
              <span>Total Simulated Fare</span>
              <span>{formatCurrency(totalFare)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Processing Simulated Payment...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Pay {formatCurrency(totalFare)} &amp; Confirm Ticket
              </>
            )}
          </button>
        </aside>
      </form>
    </div>
  )
}
