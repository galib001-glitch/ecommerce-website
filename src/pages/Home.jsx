import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import HeroCarousel from '../components/HeroCarousel'
import ProductCard from '../components/ProductCard'
import { getBanners } from '../lib/banners'
import { getCategories } from '../lib/categories'
import { getFeaturedProducts } from '../lib/products'

const OTHER_KEY = '__other__'

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getFeaturedProducts(), getBanners(), getCategories()])
      .then(([p, b, c]) => {
        setProducts(p)
        setBanners(b)
        setCategories(c)
      })
      .finally(() => setLoading(false))
  }, [])

  const groups = useMemo(() => {
    const byCategory = new Map()
    for (const p of products) {
      const key = p.categoryId || OTHER_KEY
      if (!byCategory.has(key)) byCategory.set(key, [])
      byCategory.get(key).push(p)
    }

    const result = []
    for (const c of categories) {
      const items = byCategory.get(c.id)
      if (items?.length) result.push({ id: c.id, name: c.name, items })
    }
    const other = byCategory.get(OTHER_KEY)
    if (other?.length) result.push({ id: null, name: 'More Picks', items: other })
    return result
  }, [products, categories])

  return (
    <div className="space-y-10">
      {banners.length > 0 ? (
        <HeroCarousel banners={banners} />
      ) : (
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-orange-700 text-white rounded-2xl p-8 sm:p-12 text-center">
          <div className="relative z-10">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-tight">
              Welcome to EROBOSHOP
            </h1>
            <p className="text-orange-100 mb-6 max-w-xl mx-auto">
              A student-run non-profit empowering the next generation through
              robotics — quality parts, honest prices, delivered to your door.
            </p>
            <Link
              to="/products"
              className="inline-block bg-white text-orange-700 font-semibold px-6 py-2.5 rounded-full hover:bg-orange-50 transition-colors shadow-lg shadow-black/10"
            >
              Shop Now
            </Link>
          </div>
        </section>
      )}

      <div>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">
          Featured Products
        </h2>

        {loading ? (
          <p className="text-slate-500">Loading products...</p>
        ) : groups.length === 0 ? (
          <p className="text-slate-500">
            No featured products yet — pick some from the admin Section page!
          </p>
        ) : (
          <div className="space-y-8">
            {groups.map((group) => (
              <section key={group.id ?? OTHER_KEY}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-semibold text-slate-700">
                    {group.name}
                  </h3>
                  <Link
                    to={group.id ? `/products?category=${group.id}` : '/products'}
                    className="text-sm font-medium text-orange-700 hover:text-orange-800"
                  >
                    View all &rarr;
                  </Link>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-4 px-4">
                  {group.items.map((p, i) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      index={i}
                      className="w-40 sm:w-48 md:w-56 lg:w-64 shrink-0 snap-start"
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
