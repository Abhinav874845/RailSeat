import { Clock, Map, Sparkles, TrainFront } from 'lucide-react'
import { formatCurrency, formatDuration, formatTime } from '../utils/formatters'

const TYPE_BADGE_STYLES = {
  RAJDHANI: 'bg-navy-100 text-navy-800 border-navy-200',
  SHATABDI: 'bg-sky-100 text-sky-800 border-sky-200',
  DURONTO: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  SUPERFAST: 'bg-amber-100 text-amber-800 border-amber-200',
  EXPRESS: 'bg-slate-100 text-slate-700 border-slate-200',
}

export default function TrainCard({ train, onSelectClass, onViewRoute }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold tracking-wide">
              <TrainFront className="w-3.5 h-3.5 text-sky-300" />
              {train.trainNumber}
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-navy-950">{train.trainName}</h3>
            <span
              className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                TYPE_BADGE_STYLES[train.trainType] || TYPE_BADGE_STYLES.EXPRESS
              }`}
            >
              {train.trainType}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Runs: <span className="font-medium text-slate-700">{train.runningDays}</span> • {train.distanceKm} km segment
          </p>
        </div>

        <div className="flex items-center gap-4 sm:gap-8">
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-navy-950">
              {formatTime(train.departureTime)}
            </div>
            <div className="text-xs font-semibold text-slate-600">
              {train.fromStationCode}
            </div>
          </div>

          <div className="flex flex-col items-center min-w-[100px]">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mb-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(train.durationMinutes)}
            </div>
            <div className="w-full h-[2px] bg-gradient-to-r from-navy-300 via-sky-500 to-navy-300 relative">
              <span className="w-2 h-2 rounded-full bg-navy-700 absolute -left-1 -top-[3px]" />
              <span className="w-2 h-2 rounded-full bg-sky-500 absolute -right-1 -top-[3px]" />
            </div>
            {train.dayOffsetDifference > 0 && (
              <span className="text-[11px] text-amber-700 font-semibold mt-1">
                +{train.dayOffsetDifference} day{train.dayOffsetDifference > 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="text-right">
            <div className="text-xl sm:text-2xl font-extrabold text-navy-950">
              {formatTime(train.arrivalTime)}
            </div>
            <div className="text-xs font-semibold text-slate-600">
              {train.toStationCode}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewRoute(train.trainId)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-700 hover:bg-navy-50 transition-colors"
          >
            <Map className="w-3.5 h-3.5" />
            Route
          </button>
        </div>
      </div>

      <div className="pt-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
            Select Class to Open Visual Berth Layout
          </span>
          <button
            type="button"
            onClick={() => onViewRoute(train.trainId)}
            className="sm:hidden text-xs font-semibold text-navy-700 underline"
          >
            View Route
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {train.classes.map((cls) => {
            const hasSeats = cls.availableBerths > 0
            return (
              <button
                key={cls.classCode}
                type="button"
                onClick={() => onSelectClass(train, cls.classCode)}
                className={`text-left p-3.5 rounded-xl border transition-all group ${
                  hasSeats
                    ? 'border-slate-200 bg-slate-50/60 hover:bg-navy-900 hover:border-navy-900 hover:text-white hover:-translate-y-0.5 hover:shadow-md'
                    : 'border-rose-200 bg-rose-50/40 hover:border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-extrabold">{cls.classCode}</span>
                  <span className="text-sm font-bold text-navy-800 group-hover:text-sky-300">
                    {formatCurrency(cls.fare)}
                  </span>
                </div>
                <div className="text-xs text-slate-500 group-hover:text-navy-200 truncate">
                  {cls.className}
                </div>
                <div
                  className={`mt-2 text-xs font-bold ${
                    hasSeats
                      ? 'text-emerald-600 group-hover:text-emerald-300'
                      : 'text-rose-600'
                  }`}
                >
                  {hasSeats
                    ? `AVL ${cls.availableBerths} seats`
                    : 'SOLD OUT'}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
