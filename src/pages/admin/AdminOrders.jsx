import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatBDT } from '../../lib/format'
import { deleteOrder, getAllOrders, updateOrderStatus } from '../../lib/orders'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    getAllOrders()
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(order, status) {
    setBusyId(order.id)
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)))
    try {
      await updateOrderStatus(order.id, status, order)
    } finally {
      setBusyId(null)
    }
  }

  async function handleRemove(order) {
    if (
      !confirm(
        order.status === 'cancelled'
          ? 'Permanently remove this order?'
          : 'Permanently remove this order? Its items will be restocked.',
      )
    )
      return
    setBusyId(order.id)
    try {
      await deleteOrder(order.id, order)
      setOrders((prev) => prev.filter((o) => o.id !== order.id))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Orders</h1>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : orders.length === 0 ? (
        <p className="text-slate-500 text-sm">No orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-slate-200 rounded-lg p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs text-slate-500">{order.id}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order, e.target.value)}
                    disabled={busyId === order.id}
                    className="border border-slate-300 rounded px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleStatusChange(order, 'delivered')}
                    disabled={busyId === order.id || order.status === 'delivered'}
                    className="whitespace-nowrap text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-2 py-1 hover:bg-emerald-50 disabled:opacity-40"
                  >
                    Mark as Done
                  </button>
                  {order.status === 'delivered' && (
                    <Link
                      to={`/order-confirmation/${order.id}`}
                      target="_blank"
                      className="whitespace-nowrap text-xs font-medium text-slate-600 border border-slate-300 rounded px-2 py-1 hover:bg-slate-50"
                    >
                      View Receipt
                    </Link>
                  )}
                  <button
                    onClick={() => handleRemove(order)}
                    disabled={busyId === order.id}
                    className="text-xs font-medium text-red-600 border border-red-300 rounded px-2 py-1 hover:bg-red-50 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="text-slate-800 font-medium">
                {order.shipping?.name} &middot; {order.shipping?.phone}
              </p>
              <p className="text-slate-600">
                {order.shipping?.address}, {order.shipping?.city}
              </p>
              <p className="text-slate-600">
                Payment: {order.paymentMethod}
                {order.paymentMethod === 'cod' && order.codType === 'baust'
                  ? ' (BAUST — free)'
                  : ''}
                {order.paymentMethod === 'cod' &&
                order.codType !== 'baust' &&
                order.advanceMethod
                  ? ` via ${order.advanceMethod}`
                  : ''}
                {order.transactionId ? ` (TxID: ${order.transactionId})` : ''}
                {order.paymentPhone ? ` — sent from ${order.paymentPhone}` : ''}
              </p>
              <ul className="text-slate-600 my-2">
                {order.items?.map((item, i) => (
                  <li key={i}>
                    {item.name} &times; {item.qty}
                  </li>
                ))}
              </ul>
              <p className="font-semibold text-slate-800">
                Total: {formatBDT(order.total)}
              </p>
              {order.paymentMethod === 'cod' && (
                <p className="text-slate-600">
                  Advance paid: {formatBDT(order.advanceAmount)} &middot; Due on
                  delivery: {formatBDT(order.dueOnDelivery)}
                </p>
              )}
              {order.cashOutCharge > 0 && (
                <p className="text-slate-600">
                  Cash out charge ({order.cashOutChargePercent}%):{' '}
                  {formatBDT(order.cashOutCharge)} &middot; Received via{' '}
                  {order.advanceMethod}: {formatBDT(order.amountToSend)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
