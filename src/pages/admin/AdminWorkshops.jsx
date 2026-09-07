import { useEffect, useState } from 'react'
import {
  deleteWorkshopBooking,
  getAllWorkshopBookings,
  updateWorkshopBookingStatus,
} from '../../lib/workshopBookings'
import { STATUS_LABELS } from '../../lib/projectStatus'

const STATUSES = Object.keys(STATUS_LABELS)

export default function AdminWorkshops() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    getAllWorkshopBookings()
      .then(setBookings)
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(id, status) {
    setBusyId(id)
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
    try {
      await updateWorkshopBookingStatus(id, status)
    } finally {
      setBusyId(null)
    }
  }

  async function handleRemove(id) {
    if (!confirm('Permanently remove this workshop request?')) return
    setBusyId(id)
    try {
      await deleteWorkshopBooking(id)
      setBookings((prev) => prev.filter((b) => b.id !== id))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">
        Workshop Bookings
      </h1>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : bookings.length === 0 ? (
        <p className="text-slate-500 text-sm">No workshop requests yet.</p>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-slate-200 rounded-lg p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs text-slate-500">{b.id}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={b.status}
                    onChange={(e) => handleStatusChange(b.id, e.target.value)}
                    disabled={busyId === b.id}
                    className="border border-slate-300 rounded px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleStatusChange(b.id, 'completed')}
                    disabled={busyId === b.id || b.status === 'completed'}
                    className="whitespace-nowrap text-xs font-medium text-orange-700 border border-orange-300 rounded px-2 py-1 hover:bg-orange-50 disabled:opacity-40"
                  >
                    Mark as Done
                  </button>
                  <button
                    onClick={() => handleRemove(b.id)}
                    disabled={busyId === b.id}
                    className="text-xs font-medium text-red-600 border border-red-300 rounded px-2 py-1 hover:bg-red-50 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              </div>

              {b.institution && (
                <p className="text-slate-800 font-medium mb-1">{b.institution}</p>
              )}
              {b.topic && <p className="text-slate-600 mb-1">Topic: {b.topic}</p>}
              {b.preferredDate && (
                <p className="text-slate-600 mb-1">
                  Preferred date: {b.preferredDate}
                </p>
              )}
              {b.participants && (
                <p className="text-slate-600 mb-1">
                  Expected participants: {b.participants}
                </p>
              )}
              {b.message && (
                <p className="text-slate-600 mb-2 whitespace-pre-line">{b.message}</p>
              )}

              <p className="text-slate-800 font-medium">
                {b.contactName} &middot; {b.contactPhone}
              </p>
              {b.contactEmail && <p className="text-slate-600">{b.contactEmail}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
