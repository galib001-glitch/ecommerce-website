import { useEffect, useState } from 'react'
import {
  deleteCustomOrder,
  getAllCustomOrders,
  updateCustomOrderStatus,
} from '../../lib/customOrders'
import { STATUS_LABELS } from '../../lib/projectStatus'

const STATUSES = Object.keys(STATUS_LABELS)

export default function AdminCustomOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    getAllCustomOrders()
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(id, status) {
    setBusyId(id)
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
    try {
      await updateCustomOrderStatus(id, status)
    } finally {
      setBusyId(null)
    }
  }

  async function handleRemove(id) {
    if (!confirm('Permanently remove this custom order?')) return
    setBusyId(id)
    try {
      await deleteCustomOrder(id)
      setOrders((prev) => prev.filter((o) => o.id !== id))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Custom Orders</h1>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : orders.length === 0 ? (
        <p className="text-slate-500 text-sm">No custom orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-white border border-slate-200 rounded-lg p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs text-slate-500">{o.id}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    disabled={busyId === o.id}
                    className="border border-slate-300 rounded px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleStatusChange(o.id, 'completed')}
                    disabled={busyId === o.id || o.status === 'completed'}
                    className="whitespace-nowrap text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-2 py-1 hover:bg-emerald-50 disabled:opacity-40"
                  >
                    Mark as Done
                  </button>
                  <button
                    onClick={() => handleRemove(o.id)}
                    disabled={busyId === o.id}
                    className="text-xs font-medium text-red-600 border border-red-300 rounded px-2 py-1 hover:bg-red-50 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              </div>

              {o.items?.length > 0 && (
                <div className="overflow-x-auto mb-2">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                        <th className="p-2 font-medium">Product</th>
                        <th className="p-2 font-medium">Model</th>
                        <th className="p-2 font-medium">Qty</th>
                        <th className="p-2 font-medium">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {o.items.map((item, i) => (
                        <tr key={i} className="border-b border-slate-100 last:border-0">
                          <td className="p-2 text-slate-800">{item.productName}</td>
                          <td className="p-2 text-slate-600">{item.modelName || '—'}</td>
                          <td className="p-2 text-slate-600">{item.qty}</td>
                          <td className="p-2 text-slate-600">
                            {item.description || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {o.budget && (
                <p className="text-slate-600 mb-2">Budget: {o.budget}</p>
              )}

              {o.deadline && (
                <p className="text-slate-600 mb-2">Needed by: {o.deadline}</p>
              )}

              <p className="text-slate-800 font-medium">
                {o.contactName} &middot; {o.contactPhone}
              </p>
              {o.contactAddress && (
                <p className="text-slate-600">{o.contactAddress}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
