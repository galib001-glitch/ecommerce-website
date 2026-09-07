import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { subscribeToWorkshopBooking } from '../lib/workshopBookings'
import { STATUS_COLORS, STATUS_LABELS } from '../lib/projectStatus'

export default function WorkshopConfirmation() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToWorkshopBooking(id, (data) => {
      setBooking(data)
      setLoading(false)
    })
    return unsubscribe
  }, [id])

  if (loading) return <p className="text-center py-16 text-slate-500">Loading...</p>

  if (!booking) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">
          Workshop request not found
        </h1>
        <Link
          to="/"
          className="inline-block bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Workshop request received!
        </h1>
        <p className="text-slate-600">
          We'll call you at {booking.contactPhone} to work out the details.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 text-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-xs text-slate-500">{booking.id}</span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              STATUS_COLORS[booking.status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {STATUS_LABELS[booking.status] || booking.status}
          </span>
        </div>

        {booking.institution && (
          <p className="text-slate-800 font-medium mb-1">{booking.institution}</p>
        )}
        {booking.topic && <p className="text-slate-600 mb-1">Topic: {booking.topic}</p>}
        {booking.preferredDate && (
          <p className="text-slate-600 mb-1">Preferred date: {booking.preferredDate}</p>
        )}
        {booking.participants && (
          <p className="text-slate-600 mb-3">
            Expected participants: {booking.participants}
          </p>
        )}
        {booking.message && (
          <p className="text-slate-600 mb-3 whitespace-pre-line">{booking.message}</p>
        )}

        <div className="border-t border-slate-200 pt-3 text-slate-600">
          <p>{booking.contactName}</p>
          <p>{booking.contactPhone}</p>
          {booking.contactEmail && <p>{booking.contactEmail}</p>}
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        This page updates automatically as your request status changes.
      </p>

      <div className="text-center">
        <Link
          to="/"
          className="inline-block bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
