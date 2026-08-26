import { useState } from 'react'
import { serverTimestamp } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProjectCart } from '../context/ProjectCartContext'
import { createProject } from '../lib/projects'
import { formatBDT } from '../lib/format'

export default function MakeProject() {
  const { items, removeItem, clearItems } = useProjectCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    projectName: '',
    description: '',
    features: '',
    deadline: '',
    contactName: profile?.name || '',
    contactPhone: '',
    contactAddress: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.projectName.trim() || !form.description.trim()) {
      setError('Please give your project a name and a brief description.')
      return
    }
    if (!form.contactName || !form.contactPhone) {
      setError('Please add your name and phone number so we can call you.')
      return
    }

    setSubmitting(true)
    try {
      const docRef = await createProject({
        userId: user?.uid || null,
        projectName: form.projectName.trim(),
        description: form.description.trim(),
        features: form.features.trim(),
        deadline: form.deadline || null,
        contactName: form.contactName.trim(),
        contactPhone: form.contactPhone.trim(),
        contactAddress: form.contactAddress.trim(),
        items: items.map((i) => ({ productId: i.id, name: i.name, price: i.price })),
        status: 'pending',
        createdAt: serverTimestamp(),
      })
      clearItems()
      navigate(`/project-confirmation/${docRef.id}`)
    } catch {
      setError('Something went wrong submitting your project. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-1">
          Make a Custom Project
        </h1>
        <p className="text-sm text-slate-500">
          Tell us what you want to build. Add products from their product
          pages using "Make a Project with This", or just describe it below —
          we'll call you to confirm the details.
        </p>
      </div>

      {items.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-slate-800 mb-3">
            Attached Products
          </h2>
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <div className="w-10 h-10 bg-slate-100 rounded overflow-hidden shrink-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <span className="flex-1 min-w-0 truncate text-slate-700">
                  {item.name}
                </span>
                <span className="shrink-0 text-slate-500">
                  {formatBDT(item.price)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="shrink-0 text-red-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Project name
            </label>
            <input
              value={form.projectName}
              onChange={(e) => update('projectName', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              What do you want built? (brief description)
            </label>
            <textarea
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              rows={4}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Desired features (optional)
            </label>
            <textarea
              value={form.features}
              onChange={(e) => update('features', e.target.value)}
              rows={3}
              placeholder="e.g. remote control via app, battery powered, obstacle avoidance..."
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Deadline (optional)
            </label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => update('deadline', e.target.value)}
              className="border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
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
          <textarea
            placeholder="Address (optional)"
            value={form.contactAddress}
            onChange={(e) => update('contactAddress', e.target.value)}
            rows={2}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-600 text-white font-medium py-3 rounded-md hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Project Request'}
        </button>
      </form>
    </div>
  )
}
