import { Link } from 'react-router-dom'
import { formatBDT } from '../lib/format'

export default function ProductCard({ product, index, className = '' }) {
  const image = product.images?.[0]
  const outOfStock = (product.stock ?? 0) <= 0
  const hasDiscount = product.originalPrice > product.price
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  return (
    <Link
      to={`/product/${product.id}`}
      className={`group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-orange-200 transition-all duration-200 flex flex-col ${className}`}
    >
      <div className="relative aspect-square bg-slate-100 flex items-center justify-center overflow-hidden">
        {typeof index === 'number' && (
          <span className="absolute top-2 right-2 z-10 bg-slate-900/80 text-white text-xs font-semibold h-6 w-6 rounded-full flex items-center justify-center">
            {index + 1}
          </span>
        )}
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded">
            -{discountPercent}%
          </span>
        )}
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <span className="text-slate-400 text-sm">No image</span>
        )}
      </div>
      <div className="p-3 flex-1 flex flex-col gap-1">
        <h3 className="text-sm font-medium text-slate-800 line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex flex-col">
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatBDT(product.originalPrice)}
              </span>
            )}
            <span className="text-orange-700 font-semibold">
              {formatBDT(product.price)}
            </span>
          </div>
          {outOfStock && (
            <span className="text-xs text-red-500 font-medium">Out of stock</span>
          )}
        </div>
      </div>
    </Link>
  )
}
