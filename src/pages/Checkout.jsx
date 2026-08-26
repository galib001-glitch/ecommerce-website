import { useEffect, useState } from 'react'
import { doc, increment, serverTimestamp, writeBatch } from 'firebase/firestore'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { db } from '../firebase'
import { formatBDT } from '../lib/format'

const SHIPPING_COST = 120
const MIN_ADVANCE_RATE = 0.15

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const { user, profile } = useAuth()
  const { bkashNumber, nagadNumber, bkashChargePercent, nagadChargePercent } =
    useSettings()
  const navigate = useNavigate()

  const total = subtotal + SHIPPING_COST

  const [form, setForm] = useState({
    name: profile?.name || '',
    phone: '',
    address: '',
    city: '',
  })
  // One of: 'cod_outside', 'cod_baust', 'bkash', 'nagad'
  const [paymentOption, setPaymentOption] = useState('cod_outside')
  const [advanceMethod, setAdvanceMethod] = useState('bkash')
  const [transactionId, setTransactionId] = useState('')
  const [paymentPhone, setPaymentPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [error, setError] = useState('')

  const isCod = paymentOption === 'cod_outside' || paymentOption === 'cod_baust'
  const isBaust = paymentOption === 'cod_baust'
  const minAdvance = isBaust ? 0 : Math.ceil(total * MIN_ADVANCE_RATE)
  const [advanceAmount, setAdvanceAmount] = useState(String(minAdvance))
  const requiresOnlinePayment = !isBaust

  useEffect(() => {
    setAdvanceAmount(isBaust ? '0' : String(minAdvance))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBaust])

  if (items.length === 0 && !orderPlaced) return <Navigate to="/cart" replace />

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  const dueOnDelivery = isCod ? Math.max(total - Number(advanceAmount || 0), 0) : 0

  const digitalMethod = isCod ? advanceMethod : paymentOption
  const chargePercent =
    digitalMethod === 'bkash' ? bkashChargePercent : nagadChargePercent
  const baseOnlineAmount = isCod ? Number(advanceAmount || 0) : total
  const cashOutCharge = Math.ceil((baseOnlineAmount * chargePercent) / 100)
  const amountToSend = baseOnlineAmount + cashOutCharge

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.name || !form.phone || !form.address || !form.city) {
      setError('Please fill in all shipping fields.')
      return
    }
    if (requiresOnlinePayment && !transactionId.trim()) {
      setError('Please enter your payment transaction ID.')
      return
    }
    if (requiresOnlinePayment && !paymentPhone.trim()) {
      setError('Please enter the bKash/Nagad number you sent the payment from.')
      return
    }
    if (isCod && !isBaust && Number(advanceAmount) < minAdvance) {
      setError(
        `Cash on Delivery (outside BAUST) requires a minimum advance payment of ${formatBDT(minAdvance)} (15% of total).`,
      )
      return
    }

    setSubmitting(true)
    try {
      const batch = writeBatch(db)
      const orderRef = doc(db, 'orders', crypto.randomUUID())

      batch.set(orderRef, {
        userId: user?.uid || null,
        items: items.map((i) => ({
          productId: i.id,
          name: i.name,
          price: i.price,
          qty: i.qty,
        })),
        subtotal,
        shippingCost: SHIPPING_COST,
        total,
        shipping: form,
        paymentMethod: isCod ? 'cod' : paymentOption,
        codType: isCod ? (isBaust ? 'baust' : 'outside') : null,
        isBaust,
        advanceMethod: digitalMethod,
        advanceAmount: isCod ? Number(advanceAmount) : total,
        dueOnDelivery,
        cashOutChargePercent: chargePercent,
        cashOutCharge,
        amountToSend,
        transactionId: transactionId.trim(),
        paymentPhone: paymentPhone.trim(),
        status: 'pending',
        createdAt: serverTimestamp(),
      })

      items.forEach((item) => {
        batch.update(doc(db, 'products', item.id), {
          stock: increment(-item.qty),
        })
      })

      await batch.commit()
      setOrderPlaced(true)
      navigate(`/order-confirmation/${orderRef.id}`)
      clearCart()
    } catch {
      setError('Something went wrong placing your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Shipping Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              placeholder="Full name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="border border-slate-300 rounded px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              placeholder="Phone number"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="border border-slate-300 rounded px-3 py-2 text-sm"
            />
            <input
              placeholder="City"
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              className="border border-slate-300 rounded px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Full delivery address"
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              className="border border-slate-300 rounded px-3 py-2 text-sm sm:col-span-2"
              rows={3}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Payment Method</h2>
          <div className="space-y-3">
            {[
              {
                id: 'cod_outside',
                label: 'Cash on Delivery — Outside BAUST (15% advance required)',
              },
              {
                id: 'cod_baust',
                label: 'Cash on Delivery — Inside BAUST (Free, no advance)',
              },
              {
                id: 'bkash',
                label: `bKash — full payment (Send Money to ${bkashNumber || 'TBA'})`,
              },
              {
                id: 'nagad',
                label: `Nagad — full payment (Send Money to ${nagadNumber || 'TBA'})`,
              },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="paymentOption"
                  checked={paymentOption === opt.id}
                  onChange={() => setPaymentOption(opt.id)}
                />
                {opt.label}
              </label>
            ))}

            {isBaust && (
              <p className="text-xs text-emerald-700 pl-6">
                Free Cash on Delivery for BAUST — pay the full{' '}
                {formatBDT(total)} in cash on delivery. No advance payment or
                transaction ID needed.
              </p>
            )}

            {paymentOption === 'cod_outside' && (
              <div className="mt-2 pl-6 space-y-3 border-l-2 border-slate-100">
                <p className="text-xs text-slate-500">
                  Pay a minimum advance of {formatBDT(minAdvance)} (15% of{' '}
                  {formatBDT(total)}) via bKash or Nagad now. The remaining{' '}
                  {formatBDT(dueOnDelivery)} is due in cash on delivery.
                </p>
                <div className="flex gap-4 text-sm">
                  {['bkash', 'nagad'].map((m) => (
                    <label key={m} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="advanceMethod"
                        checked={advanceMethod === m}
                        onChange={() => setAdvanceMethod(m)}
                      />
                      {m === 'bkash' ? 'bKash' : 'Nagad'} (Send to{' '}
                      {(m === 'bkash' ? bkashNumber : nagadNumber) || 'TBA'})
                    </label>
                  ))}
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Advance amount paid (BDT)
                  </label>
                  <input
                    type="number"
                    min={minAdvance}
                    max={total}
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                    className="border border-slate-300 rounded px-3 py-2 text-sm w-40"
                  />
                </div>
              </div>
            )}

            {cashOutCharge > 0 && (
              <p className="text-xs text-slate-500 mt-2">
                {digitalMethod === 'bkash' ? 'bKash' : 'Nagad'} cash out charge (
                {chargePercent}%): {formatBDT(cashOutCharge)} — please send{' '}
                <strong>{formatBDT(amountToSend)}</strong> in total.
              </p>
            )}

            {requiresOnlinePayment && (
              <>
                <input
                  placeholder={
                    isCod ? 'Advance payment transaction ID' : 'Transaction ID'
                  }
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="border border-slate-300 rounded px-3 py-2 text-sm w-full mt-2"
                />
                <input
                  placeholder="Your bKash/Nagad number (sent from)"
                  value={paymentPhone}
                  onChange={(e) => setPaymentPhone(e.target.value)}
                  className="border border-slate-300 rounded px-3 py-2 text-sm w-full"
                />
              </>
            )}
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs text-amber-800">
          <strong>NB:</strong> No warranty or product damage claims can be made
          after delivery, except in special cases. Please record an unboxing
          video and call us immediately if there is an issue.
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-600 text-white font-medium py-3 rounded-md hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? 'Placing order...' : `Place Order — ${formatBDT(total)}`}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg p-5 h-fit">
        <h2 className="font-semibold text-slate-800 mb-4">Order Summary</h2>
        <div className="space-y-2 mb-4 text-sm">
          {items.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 text-slate-600">
              <span className="line-clamp-1 flex-1 min-w-0">
                {i.name} &times; {i.qty}
              </span>
              <span className="shrink-0">{formatBDT(i.price * i.qty)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 pt-3 space-y-1 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatBDT(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{formatBDT(SHIPPING_COST)}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-800 text-base pt-1">
            <span>Total</span>
            <span>{formatBDT(total)}</span>
          </div>
          {isCod && (
            <>
              <div className="flex justify-between text-slate-600 pt-1">
                <span>Advance (online)</span>
                <span>{formatBDT(Number(advanceAmount || 0))}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Due on delivery</span>
                <span>{formatBDT(dueOnDelivery)}</span>
              </div>
            </>
          )}
          {cashOutCharge > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Cash out charge ({chargePercent}%)</span>
              <span>{formatBDT(cashOutCharge)}</span>
            </div>
          )}
          {cashOutCharge > 0 && (
            <div className="flex justify-between font-semibold text-slate-800">
              <span>Send via {digitalMethod === 'bkash' ? 'bKash' : 'Nagad'}</span>
              <span>{formatBDT(amountToSend)}</span>
            </div>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          We'll call you to confirm your order before it ships.
        </p>
      </div>
    </div>
  )
}
