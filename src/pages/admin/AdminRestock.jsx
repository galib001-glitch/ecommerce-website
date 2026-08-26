import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllProducts, updateProduct } from '../../lib/products'
import { getAllRestockRequests, updateRestockRequest } from '../../lib/restockRequests'

export default function AdminRestock() {
  const [products, setProducts] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [restockQty, setRestockQty] = useState({})
  const [savingId, setSavingId] = useState(null)

  function refresh() {
    return Promise.all([getAllProducts(), getAllRestockRequests()]).then(
      ([p, r]) => {
        setProducts(p)
        setRequests(r)
      },
    )
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  const outOfStock = products.filter((p) => (p.stock ?? 0) <= 0)
  const pendingRequests = requests.filter((r) => r.status !== 'fulfilled')

  function requestCountFor(productId) {
    return pendingRequests.filter((r) => r.productId === productId).length
  }

  async function handleRestock(productId) {
    const qty = Number(restockQty[productId]) || 0
    if (qty <= 0) return
    setSavingId(productId)
    try {
      const product = products.find((p) => p.id === productId)
      await updateProduct(productId, { stock: (product?.stock ?? 0) + qty })
      setRestockQty((prev) => ({ ...prev, [productId]: '' }))
      await refresh()
    } finally {
      setSavingId(null)
    }
  }

  async function handleMarkNotified(id) {
    await updateRestockRequest(id, { status: 'fulfilled' })
    refresh()
  }

  if (loading) return <p className="text-slate-500 text-sm">Loading...</p>

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-4">
          Out of Stock Products
        </h1>
        {outOfStock.length === 0 ? (
          <p className="text-slate-500 text-sm">Nothing out of stock right now.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                  <th className="p-2 font-medium">Product</th>
                  <th className="p-2 font-medium">Waiting customers</th>
                  <th className="p-2 font-medium">Add stock</th>
                  <th className="p-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {outOfStock.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0">
                    <td className="p-2">
                      <Link
                        to={`/admin/products/${p.id}`}
                        className="text-slate-800 hover:text-emerald-700"
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-2 text-slate-600">
                      {requestCountFor(p.id) || '—'}
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={1}
                        placeholder="Qty"
                        value={restockQty[p.id] || ''}
                        onChange={(e) =>
                          setRestockQty((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                        className="w-24 border border-slate-300 rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <button
                        onClick={() => handleRestock(p.id)}
                        disabled={savingId === p.id}
                        className="text-emerald-700 hover:underline disabled:opacity-50"
                      >
                        {savingId === p.id ? 'Saving...' : 'Restock'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-4">
          Restock Requests
        </h1>
        {requests.length === 0 ? (
          <p className="text-slate-500 text-sm">No requests yet.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                  <th className="p-2 font-medium">Product</th>
                  <th className="p-2 font-medium">Phone</th>
                  <th className="p-2 font-medium">Status</th>
                  <th className="p-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 last:border-0">
                    <td className="p-2">{r.productName}</td>
                    <td className="p-2">{r.phone}</td>
                    <td className="p-2">
                      <span
                        className={
                          r.status === 'fulfilled'
                            ? 'text-emerald-700'
                            : 'text-amber-600'
                        }
                      >
                        {r.status === 'fulfilled' ? 'Notified' : 'Pending'}
                      </span>
                    </td>
                    <td className="p-2">
                      {r.status !== 'fulfilled' && (
                        <button
                          onClick={() => handleMarkNotified(r.id)}
                          className="text-slate-600 hover:underline"
                        >
                          Mark notified
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
