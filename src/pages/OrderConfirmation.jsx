import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { formatBDT } from '../lib/format'
import { STATUS_COLORS, STATUS_LABELS } from '../lib/orderStatus'
import { subscribeToOrder } from '../lib/orders'

export default function OrderConfirmation() {
  const { id } = useParams()
  const { email, phones, address } = useSettings()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToOrder(id, (data) => {
      setOrder(data)
      setLoading(false)
    })
    return unsubscribe
  }, [id])

  if (loading) return <p className="text-center py-16 text-slate-500">Loading...</p>

  if (!order) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Order not found</h1>
        <p className="text-slate-600 mb-8">
          We couldn't find that order. Double-check the link, or sign in if you
          placed this order while logged in.
        </p>
        <Link
          to="/products"
          className="inline-block bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700"
        >
          Continue Shopping
        </Link>
      </div>
    )
  }

  const isDelivered = order.status === 'delivered'
  const orderDate = order.createdAt?.toDate ? order.createdAt.toDate() : null

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .receipt-print, .receipt-print * { visibility: visible; }
          .receipt-print { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="text-center no-print">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Thank you for your order!
        </h1>
        <p className="text-slate-600">
          We'll call you at {order.shipping?.phone} to confirm before it ships.
        </p>
      </div>

      <div className="receipt-print bg-white border border-slate-200 rounded-lg p-5 text-sm">
        <div className="text-center border-b border-slate-200 pb-3 mb-3">
          <p className="font-bold text-slate-900">EROBOSHOP</p>
          {address && <p className="text-slate-500 text-xs">{address}</p>}
          <p className="text-slate-500 text-xs">
            {[phones?.[0], email].filter(Boolean).join(' · ')}
          </p>
          {isDelivered && (
            <p className="mt-2 font-semibold text-orange-700 tracking-wide">
              RECEIPT
            </p>
          )}
        </div>

        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-xs text-slate-500">
            {order.id}
            {orderDate && <> &middot; {orderDate.toLocaleDateString()}</>}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {STATUS_LABELS[order.status] || order.status}
          </span>
        </div>

        <ul className="space-y-1 mb-4">
          {order.items?.map((item, i) => (
            <li key={i} className="flex justify-between text-slate-600">
              <span>
                {item.name} &times; {item.qty}
              </span>
              <span>{formatBDT(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-slate-200 pt-3 space-y-1">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatBDT(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{formatBDT(order.shippingCost)}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-800 text-base pt-1">
            <span>Total</span>
            <span>{formatBDT(order.total)}</span>
          </div>
          {order.paymentMethod === 'cod' && (
            <>
              <div className="flex justify-between text-slate-600 pt-1">
                <span>Advance paid (online)</span>
                <span>{formatBDT(order.advanceAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Due on delivery</span>
                <span>{formatBDT(order.dueOnDelivery)}</span>
              </div>
            </>
          )}
          {order.cashOutCharge > 0 && (
            <>
              <div className="flex justify-between text-slate-600">
                <span>Cash out charge ({order.cashOutChargePercent}%)</span>
                <span>{formatBDT(order.cashOutCharge)}</span>
              </div>
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Sent via {order.advanceMethod === 'bkash' ? 'bKash' : 'Nagad'}</span>
                <span>{formatBDT(order.amountToSend)}</span>
              </div>
            </>
          )}
        </div>

        <div className="border-t border-slate-200 mt-4 pt-4 text-slate-600 space-y-1">
          <p>{order.shipping?.name}</p>
          <p>{order.shipping?.address}, {order.shipping?.city}</p>
          <p>Payment: {order.paymentMethod}</p>
          {order.transactionId && <p>Transaction ID: {order.transactionId}</p>}
          {order.paymentPhone && <p>Sent from: {order.paymentPhone}</p>}
        </div>

        {isDelivered && (
          <p className="text-center text-xs text-slate-400 mt-4 pt-3 border-t border-slate-200">
            Thank you for shopping with EROBOSHOP!
          </p>
        )}
      </div>

      {isDelivered && (
        <div className="text-center no-print">
          <button
            onClick={() => window.print()}
            className="inline-block bg-slate-800 text-white px-6 py-2 rounded-md hover:bg-slate-900"
          >
            🧾 Print / Save Receipt
          </button>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs text-amber-800 no-print">
        <strong>NB:</strong> No warranty or product damage claims can be made
        after delivery, except in special cases. Please record an unboxing
        video and call us immediately if there is an issue.
      </div>

      <p className="text-center text-xs text-slate-500 no-print">
        This page updates automatically as your order status changes.
      </p>

      <div className="text-center no-print">
        <Link
          to="/products"
          className="inline-block bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}
