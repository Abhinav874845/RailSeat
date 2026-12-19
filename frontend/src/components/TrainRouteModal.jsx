import { useEffect, useState } from 'react'
import { X, MapPin } from 'lucide-react'
import { trainApi } from '../api/trainApi'
import { extractErrorMessage } from '../api/client'
import { formatTime } from '../utils/formatters'

export default function TrainRouteModal({ trainId, onClose }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!trainId) return
    setLoading(true)
    setError('')
    trainApi
      .getTrainDetail(trainId)
      .then(setDetail)
      .catch((err) => setError(extractErrorMessage(err, 'Could not load train schedule')))
      .finally(() => setLoading(false))
  }, [trainId])

  if (!trainId) return null

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="bg-navy-950 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">
              {detail ? `${detail.trainNumber} — ${detail.name}` : 'Train Schedule'}
            </h3>
            <p className="text-xs text-navy-200">Ordered route stops &amp; cumulative distance</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-navy-200 hover:bg-navy-800 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {loading && (
            <div className="py-12 flex justify-center">
              <div className="w-7 h-7 border-4 border-navy-200 border-t-navy-700 rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {detail && (
            <div className="space-y-0">
              {detail.routes.map((stop, idx) => (
                <div key={stop.stopOrder} className="flex gap-4 relative pb-5 last:pb-0">
                  {idx < detail.routes.length - 1 && (
                    <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-navy-200" />
                  )}
                  <div className="w-6 h-6 rounded-full bg-navy-900 text-white flex items-center justify-center text-[11px] font-bold shrink-0 z-10 mt-0.5">
                    {stop.stopOrder}
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5">
                    <div>
                      <div className="font-bold text-navy-950 text-sm flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-sky-600" />
                        {stop.stationName} ({stop.stationCode})
                      </div>
                      <div className="text-xs text-slate-500">
                        {stop.city} • Day {stop.dayOffset + 1} • {stop.distanceKm} km
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs mt-2 sm:mt-0">
                      <div>
                        <span className="text-slate-400 block">Arr</span>
                        <span className="font-bold text-slate-800">{formatTime(stop.arrivalTime)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Dep</span>
                        <span className="font-bold text-navy-800">{formatTime(stop.departureTime)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
