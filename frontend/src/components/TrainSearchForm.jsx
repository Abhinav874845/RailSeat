import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftRight, Calendar, MapPin, Search } from 'lucide-react'
import { trainApi } from '../api/trainApi'
import {
  getMaxBookingIsoDate,
  getTodayIsoDate,
  getTomorrowIsoDate,
} from '../utils/formatters'

const FALLBACK_STATIONS = [
  { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi' },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
  { code: 'KOTA', name: 'Kota Junction', city: 'Kota' },
  { code: 'BRC', name: 'Vadodara Junction', city: 'Vadodara' },
  { code: 'ST', name: 'Surat', city: 'Surat' },
  { code: 'RKMP', name: 'Rani Kamalapati', city: 'Bhopal' },
  { code: 'AGC', name: 'Agra Cantt', city: 'Agra' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata' },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune' },
  { code: 'SBC', name: 'KSR Bengaluru City Junction', city: 'Bengaluru' },
  { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai' },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
]

export default function TrainSearchForm({
  initialFrom = 'NDLS',
  initialTo = 'MMCT',
  initialDate = getTomorrowIsoDate(),
  compact = false,
  onSearch,
}) {
  const navigate = useNavigate()
  const [stations, setStations] = useState(FALLBACK_STATIONS)
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  const [date, setDate] = useState(initialDate)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    trainApi
      .getStations()
      .then((list) => {
        if (mounted && Array.isArray(list) && list.length > 0) {
          setStations(list)
        }
      })
      .catch(() => {
        // Keep fallback options only for dropdown display; search API still validates against live backend
      })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    setFrom(initialFrom)
    setTo(initialTo)
    setDate(initialDate)
  }, [initialFrom, initialTo, initialDate])

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!from || !to) {
      setError('Please select both origin and destination stations.')
      return
    }
    if (from === to) {
      setError('Origin and destination stations must be different.')
      return
    }
    if (!date) {
      setError('Please choose a journey date.')
      return
    }
    setError('')
    if (onSearch) {
      onSearch({ from, to, date })
    } else {
      navigate(`/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}`)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-white rounded-2xl shadow-xl border border-slate-200/80 ${
        compact ? 'p-4' : 'p-5 sm:p-7'
      }`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            From Station
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-navy-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full pl-10 pr-3 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white transition"
            >
              {stations.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.city} ({s.code}) — {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-1 flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap stations"
            className="w-10 h-10 rounded-full border border-slate-200 bg-slate-50 hover:bg-navy-50 hover:border-navy-300 text-navy-700 flex items-center justify-center transition-all hover:rotate-180"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        <div className="md:col-span-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            To Station
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-sky-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full pl-10 pr-3 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white transition"
            >
              {stations.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.city} ({s.code}) — {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col lg:flex-row gap-2.5">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Journey Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-navy-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={date}
                min={getTodayIsoDate()}
                max={getMaxBookingIsoDate()}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-9 pr-2.5 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white transition"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all active:scale-[0.99] whitespace-nowrap mt-auto"
          >
            <Search className="w-4 h-4" />
            Search Trains
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm text-rose-600 font-medium">{error}</p>
      )}
    </form>
  )
}
