import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { subscribeToCustomOrder } from '../lib/customOrders'
import { STATUS_COLORS, STATUS_LABELS } from '../lib/projectStatus'

export default function CustomOrderConfirmation() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToCustomOrder(id, (data) => {
      setOrder(data)
      setLoading(false)
    })
    return unsubscribe
  }, [id])

  if (loading) return <p className="text-center py-16 text-slate-500">Loading...</p>

  if (!order) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">
          Custom order not found
        </h1>
        <Link
          to="/"
          className="inline-block bg-emerald-600 text-white px-6 py-2 rounded-md hover:bg-emerald-700"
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
          Custom order received!
        </h1>
        <p className="text-slate-600">
          We'll call you at {order.contactPhone} to confirm price and
          availability.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 text-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-xs text-slate-500">{order.id}</span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {STATUS_LABELS[order.status] || order.status}
          </span>
        </div>

        {order.items?.length > 0 && (
          <div className="overflow-x-auto mb-3">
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
                {order.items.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100 last:border-0">
                    <td className="p-2 text-slate-800">{item.productName}</td>
                    <td className="p-2 text-slate-600">{item.modelName || '—'}</td>
                    <td className="p-2 text-slate-600">{item.qty}</td>
                    <td className="p-2 text-slate-600">{item.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {order.budget && <p className="text-slate-600 mb-1">Budget: {order.budget}</p>}
        {order.deadline && (
          <p className="text-slate-600 mb-3">Needed by: {order.deadline}</p>
        )}

        <div className="border-t border-slate-200 pt-3 text-slate-600">
          <p>{order.contactName}</p>
          <p>{order.contactPhone}</p>
          {order.contactAddress && <p>{order.contactAddress}</p>}
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        This page updates automatically as your order status changes.
      </p>

      <div className="text-center">
        <Link
          to="/"
          className="inline-block bg-emerald-600 text-white px-6 py-2 rounded-md hover:bg-emerald-700"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
