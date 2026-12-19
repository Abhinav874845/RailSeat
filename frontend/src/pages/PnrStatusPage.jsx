import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Search, Ticket } from 'lucide-react'
import { bookingApi } from '../api/bookingApi'
import { extractErrorMessage } from '../api/client'

const SAMPLE_PNRS = ['RS10002401', 'RS10002402', 'RS10002403', 'RS10002399']

export default function PnrStatusPage() {
  const navigate = useNavigate()
  const [pnr, setPnr] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLookup = async (e, overridePnr) => {
    if (e) e.preventDefault()
    const target = (overridePnr || pnr).trim().toUpperCase()
    if (!target) {
      setError('Please enter a PNR number.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await bookingApi.getByPnr(target)
      navigate(`/booking/confirmation/${encodeURIComponent(target)}`)
    } catch (err) {
      setError(extractErrorMessage(err, `No booking found for PNR ${target}.`))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center mx-auto">
            <Ticket className="w-6 h-6 text-sky-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-950">Simulated PNR Status</h1>
          <p className="text-sm text-slate-600">
            Enter a RailSeat PNR to inspect berth assignments, schedule, and confirmation status.
          </p>
        </div>

        <form onSubmit={(e) => handleLookup(e)} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={pnr}
            onChange={(e) => setPnr(e.target.value.toUpperCase())}
            placeholder="e.g. RS10002401"
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold tracking-wider text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Checking...' : 'Check PNR'}
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2.5 text-sm font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Sample Seeded PNRs
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PNRS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setPnr(code)
                  handleLookup(null, code)
                }}
                className="px-3 py-1.5 rounded-lg bg-navy-50 hover:bg-navy-100 text-navy-800 text-xs font-bold tracking-wide transition-colors"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
