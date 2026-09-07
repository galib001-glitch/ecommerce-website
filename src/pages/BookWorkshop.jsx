import { useState } from 'react'
import { serverTimestamp } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createWorkshopBooking } from '../lib/workshopBookings'

export default function BookWorkshop() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    institution: '',
    contactName: profile?.name || '',
    contactPhone: '',
    contactEmail: '',
    preferredDate: '',
    participants: '',
    topic: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.contactName.trim() || !form.contactPhone.trim()) {
      setError('Please add your name and phone number so we can call you.')
      return
    }

    setSubmitting(true)
    try {
      const docRef = await createWorkshopBooking({
        userId: user?.uid || null,
        institution: form.institution.trim(),
        contactName: form.contactName.trim(),
        contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        preferredDate: form.preferredDate || null,
        participants: form.participants ? Number(form.participants) : null,
        topic: form.topic.trim(),
        message: form.message.trim(),
        status: 'pending',
        createdAt: serverTimestamp(),
      })
      navigate(`/workshop-confirmation/${docRef.id}`)
    } catch {
      setError('Something went wrong submitting your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-1">
          Book a Workshop
        </h1>
        <p className="text-sm text-slate-500">
          Want our team to run a hands-on robotics workshop at your school,
          club, or event? Tell us a bit about it and we'll call you to work
          out the details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-800">
            Workshop Details
          </h2>
          <input
            placeholder="School / institution / club name"
            value={form.institution}
            onChange={(e) => update('institution', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <input
            placeholder="Topic (e.g. Intro to Arduino, Line Follower Robots)"
            value={form.topic}
            onChange={(e) => update('topic', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Preferred date (optional)
              </label>
              <input
                type="date"
                value={form.preferredDate}
                onChange={(e) => update('preferredDate', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Expected participants (optional)
              </label>
              <input
                type="number"
                min={1}
                placeholder="e.g. 30"
                value={form.participants}
                onChange={(e) => update('participants', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              />
            </div>
          </div>
          <textarea
            placeholder="Anything else we should know? (optional)"
            value={form.message}
            onChange={(e) => update('message', e.target.value)}
            rows={3}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-800">Contact Info</h2>
          <input
            placeholder="Your name"
            value={form.contactName}
            onChange={(e) => update('contactName', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <input
            placeholder="Phone number"
            value={form.contactPhone}
            onChange={(e) => update('contactPhone', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={form.contactEmail}
            onChange={(e) => update('contactEmail', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-orange-600 text-white font-medium py-3 rounded-md hover:bg-orange-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Request Workshop'}
        </button>
      </form>
    </div>
  )
}
