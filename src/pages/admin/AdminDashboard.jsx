import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders } from '../../lib/orders'
import { getAllProducts } from '../../lib/products'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, pending: 0 })

  useEffect(() => {
    Promise.all([getAllProducts(), getAllOrders()]).then(([products, orders]) => {
      setStats({
        products: products.length,
        orders: orders.length,
        pending: orders.filter((o) => o.status === 'pending').length,
      })
    })
  }, [])

  const cards = [
    { label: 'Products', value: stats.products, to: '/admin/products' },
    { label: 'Total Orders', value: stats.orders, to: '/admin/orders' },
    { label: 'Pending Orders', value: stats.pending, to: '/admin/orders' },
  ]

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Dashboard</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="bg-white border border-slate-200 rounded-lg p-5 hover:shadow-md"
          >
            <p className="text-2xl font-bold text-slate-800">{c.value}</p>
            <p className="text-sm text-slate-500">{c.label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
