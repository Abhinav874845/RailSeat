import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Filter, TrainFront } from 'lucide-react'
import { trainApi } from '../api/trainApi'
import { extractErrorMessage } from '../api/client'
import TrainSearchForm from '../components/TrainSearchForm'
import TrainCard from '../components/TrainCard'
import TrainRouteModal from '../components/TrainRouteModal'
import { formatDate, getTomorrowIsoDate } from '../utils/formatters'

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const from = searchParams.get('from') || 'NDLS'
  const to = searchParams.get('to') || 'MMCT'
  const date = searchParams.get('date') || getTomorrowIsoDate()

  const [trains, setTrains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [classFilter, setClassFilter] = useState('ALL')
  const [routeModalTrainId, setRouteModalTrainId] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    trainApi
      .searchTrains({ from, to, date })
      .then((data) => {
        if (active) setTrains(data)
      })
      .catch((err) => {
        if (active) {
          setTrains([])
          setError(extractErrorMessage(err, 'Unable to fetch trains for this route.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [from, to, date])

  const handleSearch = ({ from: nextFrom, to: nextTo, date: nextDate }) => {
    setSearchParams({ from: nextFrom, to: nextTo, date: nextDate })
  }

  const handleSelectClass = async (train, classCode) => {
    try {
      const coaches = await trainApi.getCoaches({
        trainId: train.trainId,
        classCode,
        date,
        from,
        to,
      })
      if (!coaches || coaches.length === 0) {
        setError(`No coaches found for class ${classCode}.`)
        return
      }
      navigate(
        `/trains/${train.trainId}/seats?coachId=${coaches[0].coachId}&from=${encodeURIComponent(
          from
        )}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}`
      )
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load coaches for this train.'))
    }
  }

  const filteredTrains = trains.filter((train) => {
    if (classFilter === 'ALL') return true
    return train.classes.some((c) => c.classCode === classFilter)
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <TrainSearchForm
        initialFrom={from}
        initialTo={to}
        initialDate={date}
        compact
        onSearch={handleSearch}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-950">
            {from} → {to} Trains
          </h1>
          <p className="text-sm text-slate-600">
            Journey Date: <span className="font-semibold text-navy-800">{formatDate(date)}</span> •{' '}
            {loading ? 'Searching...' : `${filteredTrains.length} train(s) found`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Class:
          </span>
          {['ALL', '1A', '2A', '3A', 'SL', 'CC'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setClassFilter(code)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                classFilter === code
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-navy-300'
              }`}
            >
              {code}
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
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse p-6"
            />
          ))}
        </div>
      ) : filteredTrains.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <TrainFront className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-navy-950">No Direct Simulated Trains Found</h3>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            Try another date or popular corridor such as NDLS → MMCT, NDLS → RKMP, PUNE → MMCT, or NDLS → HWH.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTrains.map((train) => (
            <TrainCard
              key={train.trainId}
              train={train}
              onSelectClass={handleSelectClass}
              onViewRoute={setRouteModalTrainId}
            />
          ))}
        </div>
      )}

      <TrainRouteModal
        trainId={routeModalTrainId}
        onClose={() => setRouteModalTrainId(null)}
      />
    </div>
  )
}
