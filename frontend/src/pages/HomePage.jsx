import { useNavigate } from 'react-router-dom'
import {
  Armchair,
  CheckCircle2,
  Compass,
  CreditCard,
  ShieldCheck,
  Sparkles,
  TrainFront,
} from 'lucide-react'
import TrainSearchForm from '../components/TrainSearchForm'
import { getTomorrowIsoDate } from '../utils/formatters'

const POPULAR_ROUTES = [
  { from: 'NDLS', to: 'MMCT', label: 'New Delhi → Mumbai Central', tag: 'Rajdhani & Mail' },
  { from: 'NDLS', to: 'RKMP', label: 'New Delhi → Bhopal (RKMP)', tag: 'Shatabdi Chair Car' },
  { from: 'PUNE', to: 'MMCT', label: 'Pune → Mumbai Central', tag: 'Deccan Queen' },
  { from: 'NDLS', to: 'HWH', label: 'New Delhi → Howrah', tag: 'Howrah Rajdhani' },
  { from: 'SBC', to: 'NDLS', label: 'Bengaluru → New Delhi', tag: 'Karnataka Express' },
  { from: 'ADI', to: 'NDLS', label: 'Ahmedabad → New Delhi', tag: 'Swarna Jayanti' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const tomorrow = getTomorrowIsoDate()

  const handleQuickRoute = (from, to) => {
    navigate(`/search?from=${from}&to=${to}&date=${tomorrow}`)
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-navy-800/80 border border-navy-700 px-3.5 py-1.5 rounded-full text-xs font-semibold text-sky-300 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Cinema-Style Visual Indian Railway Berth Selection
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Pick Your Exact Train Berth,{' '}
              <span className="text-sky-300">Just Like a Movie Seat.</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-navy-100 max-w-2xl leading-relaxed">
              Explore live simulated Indian Railway coach layouts across 1A, 2A, 3A, Sleeper, and
              Chair Car. Choose your lower, side-lower, or window seat with instant PNR confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* Floating Search Widget */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <TrainSearchForm />
      </section>

      {/* Popular Simulated Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-navy-950 flex items-center gap-2">
              <Compass className="w-6 h-6 text-navy-700" />
              Popular Corridors
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Click any route to jump straight into tomorrow&apos;s simulated departures.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {POPULAR_ROUTES.map((route) => (
            <button
              key={`${route.from}-${route.to}`}
              type="button"
              onClick={() => handleQuickRoute(route.from, route.to)}
              className="text-left bg-white rounded-2xl border border-slate-200 p-5 hover:border-navy-400 hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-navy-50 text-navy-700">
                  {route.tag}
                </span>
                <TrainFront className="w-4 h-4 text-slate-400 group-hover:text-navy-700 transition-colors" />
              </div>
              <div className="text-base font-bold text-navy-950 group-hover:text-navy-700">
                {route.label}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {route.from} → {route.to} • Explore Coach Layouts →
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Visual Berth Legend + How It Works */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
              How RailSeat Works
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              No more blind berth allotment surprises—inspect every bay, aisle, and side berth before paying.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
              <div className="w-11 h-11 rounded-xl bg-navy-900 text-white flex items-center justify-center mb-4">
                <TrainFront className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-navy-950 mb-1.5">1. Search Route &amp; Class</h3>
              <p className="text-sm text-slate-600">
                Enter your origin, destination, and date to view segment-aware availability and fares.
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-4">
                <Armchair className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-navy-950 mb-1.5">2. Tap Berths Visually</h3>
              <p className="text-sm text-slate-600">
                Browse bays in H1, A1, B1, S1, or C1. Pick green available berths and lock them for 10 minutes.
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
              <div className="w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center mb-4">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-navy-950 mb-1.5">3. Simulated Pay &amp; PNR</h3>
              <p className="text-sm text-slate-600">
                Enter passenger details, complete simulated checkout, and receive an instant PNR e-ticket.
              </p>
            </div>
          </div>

          <div className="bg-navy-950 text-white rounded-2xl p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-sky-300 shrink-0" />
              <div>
                <h4 className="font-bold text-base">Clear Cinema-Style Seat Legend</h4>
                <p className="text-xs text-navy-200">
                  Every coach map uses universal status colors for instant clarity.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-2 bg-navy-900 px-3 py-2 rounded-xl border border-navy-800">
                <span className="w-3.5 h-3.5 rounded bg-emerald-400 inline-block" /> Green: Available
              </span>
              <span className="inline-flex items-center gap-2 bg-navy-900 px-3 py-2 rounded-xl border border-navy-800">
                <span className="w-3.5 h-3.5 rounded bg-amber-300 inline-block" /> Yellow: Selected
              </span>
              <span className="inline-flex items-center gap-2 bg-navy-900 px-3 py-2 rounded-xl border border-navy-800">
                <span className="w-3.5 h-3.5 rounded bg-rose-400 inline-block" /> Red: Booked
              </span>
              <span className="inline-flex items-center gap-2 bg-navy-900 px-3 py-2 rounded-xl border border-navy-800">
                <span className="w-3.5 h-3.5 rounded bg-slate-400 inline-block" /> Grey: Unavailable
              </span>
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <CheckCircle2 className="w-4 h-4" /> Academic Simulation
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
