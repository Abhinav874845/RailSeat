import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  TrainFront,
  Ticket,
  Search,
  ShieldCheck,
  LogOut,
  User,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
      isActive
        ? 'bg-navy-800 text-white'
        : 'text-navy-100 hover:bg-navy-800/70 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 bg-navy-950/95 backdrop-blur border-b border-navy-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-navy-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <TrainFront className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-white">RailSeat</span>
            <span className="hidden lg:inline-block ml-2 text-[11px] uppercase tracking-wider text-sky-300 font-semibold">
              Visual Berth Booking
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink to="/" className={navLinkClass} end>
            <Search className="w-4 h-4" />
            Book Trains
          </NavLink>
          <NavLink to="/pnr" className={navLinkClass}>
            <Ticket className="w-4 h-4" />
            PNR Status
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass}>
              <Ticket className="w-4 h-4" />
              My Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 bg-navy-900 border border-navy-800 px-3 py-1.5 rounded-full">
                <div className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-medium text-white max-w-[140px] truncate">
                  {user.fullName}
                </span>
                {isAdmin && (
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-navy-100 hover:text-white hover:bg-navy-800 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-navy-100 hover:text-white hover:bg-navy-800 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-navy-950 hover:bg-sky-50 transition-colors shadow-sm"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-lg text-navy-100 hover:bg-navy-800"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-navy-900 border-t border-navy-800 px-4 py-3 space-y-1.5">
          <NavLink to="/" className={navLinkClass} onClick={() => setMobileOpen(false)} end>
            <Search className="w-4 h-4" /> Book Trains
          </NavLink>
          <NavLink to="/pnr" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Ticket className="w-4 h-4" /> PNR Status
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <Ticket className="w-4 h-4" /> My Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <ShieldCheck className="w-4 h-4 text-amber-300" /> Admin
            </NavLink>
          )}
          <div className="pt-2 border-t border-navy-800 flex items-center justify-between">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-navy-100 font-medium">{user.fullName}</span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-rose-300 font-semibold flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 w-full">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-sm font-semibold text-white bg-navy-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-sm font-semibold bg-white text-navy-950"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
