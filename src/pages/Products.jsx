import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getCategories } from '../lib/categories'
import { getAllProducts, getProductsByCategory } from '../lib/products'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('category') || ''
  const q = searchParams.get('q') || ''

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCategories().then(setCategories)
  }, [])

  useEffect(() => {
    setLoading(true)
    const fetcher = categoryId
      ? getProductsByCategory(categoryId)
      : getAllProducts()
    fetcher.then(setProducts).finally(() => setLoading(false))
  }, [categoryId])

  const filtered = q
    ? products.filter((p) => p.name?.toLowerCase().includes(q.toLowerCase()))
    : products

  const activeCategory = categories.find((c) => c.id === categoryId)

  return (
    <div className="grid sm:grid-cols-[200px_1fr] gap-6 sm:gap-8">
      <aside>
        <h2 className="font-semibold text-slate-800 mb-3">Categories</h2>
        <ul className="space-y-1 text-sm">
          <li>
            <button
              onClick={() => setSearchParams(q ? { q } : {})}
              className={`text-left w-full px-2 py-1 rounded ${
                !categoryId
                  ? 'bg-orange-50 text-orange-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All Products
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() =>
                  setSearchParams(q ? { category: c.id, q } : { category: c.id })
                }
                className={`text-left w-full px-2 py-1 rounded ${
                  categoryId === c.id
                    ? 'bg-orange-50 text-orange-700 font-medium'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-4">
          {q
            ? `Search results for "${q}"`
            : activeCategory
              ? activeCategory.name
              : 'All Products'}
        </h1>
        {loading ? (
          <p className="text-slate-500">Loading products...</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-500">No products found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
