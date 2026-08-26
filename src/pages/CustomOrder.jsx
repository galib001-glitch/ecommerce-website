import { useState } from 'react'
import { serverTimestamp } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createCustomOrder } from '../lib/customOrders'

const emptyRow = { productName: '', modelName: '', qty: '1', description: '' }

export default function CustomOrder() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [rows, setRows] = useState([{ ...emptyRow }])
  const [form, setForm] = useState({
    budget: '',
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

  function updateRow(index, field, value) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    )
  }

  function addRow() {
    setRows((prev) => [...prev, { ...emptyRow }])
  }

  function removeRow(index) {
    setRows((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const validRows = rows.filter((r) => r.productName.trim())
    if (validRows.length === 0) {
      setError('Please add at least one product with a name.')
      return
    }
    if (!form.contactName || !form.contactPhone) {
      setError('Please add your name and phone number so we can call you.')
      return
    }

    setSubmitting(true)
    try {
      const docRef = await createCustomOrder({
        userId: user?.uid || null,
        items: validRows.map((r) => ({
          productName: r.productName.trim(),
          modelName: r.modelName.trim(),
          qty: Number(r.qty) || 1,
          description: r.description.trim(),
        })),
        budget: form.budget.trim(),
        deadline: form.deadline || null,
        contactName: form.contactName.trim(),
        contactPhone: form.contactPhone.trim(),
        contactAddress: form.contactAddress.trim(),
        status: 'pending',
        createdAt: serverTimestamp(),
      })
      navigate(`/custom-order-confirmation/${docRef.id}`)
    } catch {
      setError('Something went wrong submitting your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-1">
          Request a Custom Order
        </h1>
        <p className="text-sm text-slate-500">
          Want something specific that isn't in our catalog — a bulk order, a
          custom spec, or a hard-to-find item? List the products below and
          we'll call you to confirm price and availability.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                  <th className="p-2 font-medium min-w-[160px]">Product Name</th>
                  <th className="p-2 font-medium min-w-[140px]">Model Name</th>
                  <th className="p-2 font-medium w-20">Qty</th>
                  <th className="p-2 font-medium min-w-[200px]">Description</th>
                  <th className="p-2 font-medium w-10"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-b border-slate-100 last:border-0">
                    <td className="p-2">
                      <input
                        value={row.productName}
                        onChange={(e) => updateRow(i, 'productName', e.target.value)}
                        placeholder="e.g. Arduino Uno"
                        className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        value={row.modelName}
                        onChange={(e) => updateRow(i, 'modelName', e.target.value)}
                        placeholder="e.g. R3"
                        className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={1}
                        value={row.qty}
                        onChange={(e) => updateRow(i, 'qty', e.target.value)}
                        className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        value={row.description}
                        onChange={(e) => updateRow(i, 'description', e.target.value)}
                        placeholder="Specs, color, notes..."
                        className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="p-2 text-center">
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(i)}
                          className="text-red-500 hover:underline text-xs"
                        >
                          &times;
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addRow}
            className="mt-3 text-sm font-medium text-emerald-700 hover:underline"
          >
            + Add Row
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Budget (optional)
            </label>
            <input
              placeholder="e.g. ৳5,000 - ৳8,000"
              value={form.budget}
              onChange={(e) => update('budget', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Needed by (optional)
            </label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => update('deadline', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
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
          {submitting ? 'Submitting...' : 'Submit Custom Order'}
        </button>
      </form>
    </div>
  )
}
