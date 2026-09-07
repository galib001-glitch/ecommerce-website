import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders } from '../../lib/orders'
import { getAllProducts } from '../../lib/products'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, featured: 0, orders: 0, pending: 0 })

  useEffect(() => {
    Promise.all([getAllProducts(), getAllOrders()]).then(([products, orders]) => {
      setStats({
        products: products.length,
        featured: products.filter((p) => p.featured).length,
        orders: orders.length,
        pending: orders.filter((o) => o.status === 'pending').length,
      })
    })
  }, [])

  const cards = [
    { label: 'Products', value: stats.products, to: '/admin/products' },
    { label: 'Featured (Section)', value: stats.featured, to: '/admin/section' },
    { label: 'Total Orders', value: stats.orders, to: '/admin/orders' },
    { label: 'Pending Orders', value: stats.pending, to: '/admin/orders' },
  ]

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Dashboard</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-orange-200 transition-all"
          >
            <p className="text-2xl font-bold text-slate-800">{c.value}</p>
            <p className="text-sm text-slate-500">{c.label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
