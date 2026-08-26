import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatBDT } from '../lib/format'

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-600 mb-4">Your cart is empty.</p>
        <Link
          to="/products"
          className="inline-block bg-emerald-600 text-white px-5 py-2 rounded-md hover:bg-emerald-700"
        >
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 bg-white border border-slate-200 rounded-lg p-3"
          >
            <div className="w-16 h-16 bg-slate-100 rounded overflow-hidden shrink-0">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <Link
                to={`/product/${item.id}`}
                className="font-medium text-slate-800 hover:text-emerald-700 line-clamp-1"
              >
                {item.name}
              </Link>
              <p className="text-emerald-700 text-sm font-semibold">
                {formatBDT(item.price)}
              </p>
            </div>
            <input
              type="number"
              min={1}
              max={item.stock ?? undefined}
              value={item.qty}
              onChange={(e) => updateQty(item.id, Number(e.target.value))}
              className="w-16 border border-slate-300 rounded px-2 py-1 text-sm"
            />
            <button
              onClick={() => removeItem(item.id)}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 h-fit">
        <h2 className="font-semibold text-slate-800 mb-4">Order Summary</h2>
        <div className="flex justify-between text-sm text-slate-600 mb-2">
          <span>Subtotal</span>
          <span>{formatBDT(subtotal)}</span>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Shipping cost is calculated at checkout.
        </p>
        <button
          onClick={() => navigate('/checkout')}
          className="w-full bg-emerald-600 text-white font-medium py-2 rounded-md hover:bg-emerald-700"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  )
}
