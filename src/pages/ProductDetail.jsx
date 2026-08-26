import { useEffect, useState } from 'react'
import { serverTimestamp } from 'firebase/firestore'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useProjectCart } from '../context/ProjectCartContext'
import { formatBDT } from '../lib/format'
import { getProduct } from '../lib/products'
import { createRestockRequest } from '../lib/restockRequests'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addItem } = useCart()
  const { addItem: addProjectItem } = useProjectCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [notifyPhone, setNotifyPhone] = useState('')
  const [notifying, setNotifying] = useState(false)
  const [notifySent, setNotifySent] = useState(false)

  useEffect(() => {
    setLoading(true)
    getProduct(id)
      .then(setProduct)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-center py-10">Loading...</p>
  if (!product) return <p className="text-center py-10">Product not found.</p>

  const images = product.images?.length ? product.images : [null]
  const outOfStock = (product.stock ?? 0) <= 0
  const hasDiscount = product.originalPrice > product.price
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  function showPrevImage() {
    setActiveImage((i) => (i - 1 + images.length) % images.length)
  }

  function showNextImage() {
    setActiveImage((i) => (i + 1) % images.length)
  }

  function handleAddToCart() {
    addItem(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  function handleBuyNow() {
    addItem(product, qty)
    navigate('/cart')
  }

  function handleMakeProject() {
    addProjectItem(product)
    navigate('/make-project')
  }

  async function handleNotifySeller(e) {
    e.preventDefault()
    if (!notifyPhone.trim()) return
    setNotifying(true)
    try {
      await createRestockRequest({
        productId: product.id,
        productName: product.name,
        phone: notifyPhone.trim(),
        userId: user?.uid || null,
        status: 'pending',
        createdAt: serverTimestamp(),
      })
      setNotifySent(true)
    } finally {
      setNotifying(false)
    }
  }

  return (
    <div className="grid sm:grid-cols-2 gap-8">
      <div>
        <div className="relative aspect-square bg-white border border-slate-200 rounded-lg flex items-center justify-center overflow-hidden mb-3">
          {images[activeImage] ? (
            <img
              src={images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-slate-400">No image</span>
          )}
          {images.length > 1 && (
            <>
              <button
                onClick={showPrevImage}
                aria-label="Previous image"
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center"
              >
                &lsaquo;
              </button>
              <button
                onClick={showNextImage}
                aria-label="Next image"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center"
              >
                &rsaquo;
              </button>
            </>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`w-16 h-16 border rounded overflow-hidden ${
                  i === activeImage ? 'border-emerald-600' : 'border-slate-200'
                }`}
              >
                {img && (
                  <img src={img} alt="" className="w-full h-full object-cover" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <Link to="/products" className="text-sm text-emerald-700 hover:underline">
          &larr; Back to products
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-2 mb-2">
          {product.name}
        </h1>
        <div className="flex items-center gap-3 mb-4">
          <p className="text-2xl font-semibold text-emerald-700">
            {formatBDT(product.price)}
          </p>
          {hasDiscount && (
            <>
              <p className="text-lg text-slate-400 line-through">
                {formatBDT(product.originalPrice)}
              </p>
              <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
                -{discountPercent}%
              </span>
            </>
          )}
        </div>

        <p className="text-sm mb-4">
          {outOfStock ? (
            <span className="text-red-500 font-medium">Out of stock</span>
          ) : (
            <span className="text-slate-600">
              {product.stock} in stock
            </span>
          )}
        </p>

        {product.description && (
          <p className="text-slate-700 whitespace-pre-line mb-6">
            {product.description}
          </p>
        )}

        {outOfStock && (
          <div className="mb-6 border border-amber-200 bg-amber-50 rounded-lg p-4">
            <p className="text-sm text-amber-800 font-medium mb-2">
              This product is currently out of stock.
            </p>
            {notifySent ? (
              <p className="text-sm text-emerald-700">
                Thanks — the seller has been notified and will reach out once
                it's restocked.
              </p>
            ) : (
              <form
                onSubmit={handleNotifySeller}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="tel"
                  placeholder="Your phone number"
                  value={notifyPhone}
                  onChange={(e) => setNotifyPhone(e.target.value)}
                  required
                  className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={notifying}
                  className="bg-amber-600 text-white font-medium px-4 py-2 rounded-md hover:bg-amber-700 disabled:opacity-50"
                >
                  {notifying ? 'Sending...' : 'Notify Seller'}
                </button>
              </form>
            )}
          </div>
        )}

        {!outOfStock && (
          <div className="flex items-center gap-3 mb-4">
            <label className="text-sm text-slate-600">Qty</label>
            <input
              type="number"
              min={1}
              max={product.stock}
              value={qty}
              onChange={(e) =>
                setQty(Math.max(1, Math.min(Number(e.target.value), product.stock)))
              }
              className="w-20 border border-slate-300 rounded px-2 py-1 text-sm"
            />
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="flex-1 border border-emerald-600 text-emerald-700 font-medium py-2 rounded-md hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {added ? 'Added!' : 'Add to Cart'}
          </button>
          <button
            onClick={handleBuyNow}
            disabled={outOfStock}
            className="flex-1 bg-emerald-600 text-white font-medium py-2 rounded-md hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Buy Now
          </button>
        </div>

        <button
          onClick={handleMakeProject}
          className="w-full mt-3 border border-slate-300 text-slate-700 font-medium py-2 rounded-md hover:bg-slate-50"
        >
          Make a Project with This
        </button>
      </div>
    </div>
  )
}
