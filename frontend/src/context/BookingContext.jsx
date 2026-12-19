import { createContext, useContext, useState } from 'react'

const BookingContext = createContext(null)

export function BookingProvider({ children }) {
  const [bookingDraft, setBookingDraft] = useState(null)
  const [latestBooking, setLatestBooking] = useState(null)

  const clearDraft = () => setBookingDraft(null)

  return (
    <BookingContext.Provider
      value={{
        bookingDraft,
        setBookingDraft,
        clearDraft,
        latestBooking,
        setLatestBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used inside BookingProvider')
  return ctx
}
