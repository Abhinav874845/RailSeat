import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Printer,
  Ticket,
  TrainFront,
  XCircle,
} from 'lucide-react'
import { bookingApi } from '../api/bookingApi'
import { extractErrorMessage } from '../api/client'
import { useBooking } from '../context/BookingContext'
import {
  BERTH_TYPE_LABELS,
  formatCurrency,
  formatDate,
  formatTime,
} from '../utils/formatters'

export default function BookingConfirmationPage() {
  const { pnr } = useParams()
  const { latestBooking } = useBooking()
  const [booking, setBooking] = useState(
    latestBooking?.pnr === pnr ? latestBooking : null
  )
  const [loading, setLoading] = useState(!booking)
  const [error, setError] = useState('')

  useEffect(() => {
    if (booking?.pnr === pnr) return
    setLoading(true)
    bookingApi
      .getByPnr(pnr)
      .then(setBooking)
      .catch((err) => setError(extractErrorMessage(err, 'Could not load ticket details.')))
      .finally(() => setLoading(false))
  }, [pnr])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-navy-200 border-t-navy-700 rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-6 flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
          <div>
            <h2 className="font-bold">Ticket Not Found</h2>
            <p className="text-sm">{error || 'Unable to retrieve booking.'}</p>
          </div>
        </div>
      </div>
    )
  }

  const isConfirmed = booking.bookingStatus === 'CONFIRMED'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div
        className={`rounded-2xl p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isConfirmed
            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
            : 'bg-rose-50 border-rose-200 text-rose-950'
        }`}
      >
        <div className="flex items-center gap-3">
          {isConfirmed ? (
            <CheckCircle2 className="w-9 h-9 text-emerald-600 shrink-0" />
          ) : (
            <XCircle className="w-9 h-9 text-rose-600 shrink-0" />
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold">
              {isConfirmed ? 'Simulated Booking Confirmed!' : 'Booking Cancelled'}
            </h1>
            <p className="text-sm opacity-80">
              {isConfirmed
                ? 'Your selected berths are reserved in the RailSeat simulation database.'
                : 'This ticket has been cancelled and simulated refund status is recorded.'}
            </p>
          </div>
        </div>
        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 text-center shrink-0">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
            PNR Number
          </span>
          <span className="text-xl font-black tracking-widest text-navy-950">{booking.pnr}</span>
        </div>
      </div>

      {/* E-Ticket Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-navy-950 text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <TrainFront className="w-6 h-6 text-sky-300" />
            <div>
              <div className="text-lg font-extrabold">
                {booking.trainNumber} — {booking.trainName}
              </div>
              <div className="text-xs text-navy-200">
                Coach {booking.coachCode} • {booking.className} ({booking.classCode})
              </div>
            </div>
          </div>
          <div className="text-sm font-semibold text-sky-300">
            {formatDate(booking.journeyDate)}
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
            <div>
              <div className="text-xs uppercase font-semibold text-slate-400">Boarding</div>
              <div className="text-lg font-extrabold text-navy-950">
                {booking.fromStationCode} ({formatTime(booking.departureTime)})
              </div>
              <div className="text-xs text-slate-600">{booking.fromStationName}</div>
            </div>
            <div className="flex items-center sm:justify-center">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-navy-100 text-navy-800">
                Simulated E-Ticket
              </span>
            </div>
            <div className="sm:text-right">
              <div className="text-xs uppercase font-semibold text-slate-400">Destination</div>
              <div className="text-lg font-extrabold text-navy-950">
                {booking.toStationCode} ({formatTime(booking.arrivalTime)})
              </div>
              <div className="text-xs text-slate-600">{booking.toStationName}</div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
              Passengers &amp; Berth Assignments
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Passenger</th>
                    <th className="py-2.5 px-4">Age / Gender</th>
                    <th className="py-2.5 px-4">Coach &amp; Berth</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 pl-4 text-right">Fare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {booking.passengers.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4 font-bold text-navy-950">{p.passengerName}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {p.age} yrs • {p.gender}
                      </td>
                      <td className="py-3 px-4 font-bold text-navy-800">
                        {booking.coachCode}-{p.berthLabel} ({p.berthType} —{' '}
                        {BERTH_TYPE_LABELS[p.berthType]})
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            p.passengerStatus === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {p.passengerStatus}
                        </span>
                      </td>
                      <td className="py-3 pl-4 text-right font-semibold">
                        {formatCurrency(p.fare)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100 text-sm">
            <div className="text-slate-600">
              Simulated Payment:{' '}
              <span className="font-bold text-slate-900">
                {booking.payment?.paymentMethod} ({booking.payment?.paymentStatus})
              </span>{' '}
              • Ref: <code className="text-xs">{booking.payment?.transactionRef}</code>
            </div>
            <div className="text-lg font-extrabold text-navy-950">
              Total Fare: {formatCurrency(booking.totalFare)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Printer className="w-4 h-4" />
          Print Simulated E-Ticket
        </button>

        <div className="flex gap-3">
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
          >
            <Ticket className="w-4 h-4" />
            Go to My Bookings
          </Link>
        </div>
      </div>
    </div>
  )
}
