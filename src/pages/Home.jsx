import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HeroCarousel from '../components/HeroCarousel'
import ProductCard from '../components/ProductCard'
import { getBanners } from '../lib/banners'
import { getNewestProducts } from '../lib/products'

export default function Home() {
  const [products, setProducts] = useState([])
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getNewestProducts(8), getBanners()])
      .then(([p, b]) => {
        setProducts(p)
        setBanners(b)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-10">
      {banners.length > 0 ? (
        <HeroCarousel banners={banners} />
      ) : (
        <section className="bg-emerald-700 text-white rounded-xl p-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">
            Welcome to Eroboshop
          </h1>
          <p className="text-emerald-100 mb-6">
            Quality products, honest prices, delivered to your door.
          </p>
          <Link
            to="/products"
            className="inline-block bg-white text-emerald-700 font-semibold px-6 py-2 rounded-md hover:bg-emerald-50"
          >
            Shop Now
          </Link>
        </section>
      )}

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">
          New Arrivals
        </h2>
        {loading ? (
          <p className="text-slate-500">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-slate-500">
            No products yet — check back soon!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
