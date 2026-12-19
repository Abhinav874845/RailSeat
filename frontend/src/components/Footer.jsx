import { TrainFront } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-200 border-t border-navy-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <TrainFront className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-white">RailSeat</span>
          <span className="text-xs text-navy-300">— Visual Indian Railway Seat Booking</span>
        </div>
        <p className="text-xs text-navy-300 text-center sm:text-right">
          Simulated college project using mock railway schedules &amp; simulated payments. Not affiliated with IRCTC.
        </p>
      </div>
    </footer>
  )
}
