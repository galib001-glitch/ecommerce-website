import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../lib/categories'

export default function CategoryNav() {
  const [categories, setCategories] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  return (
    <>
      <nav className="bg-slate-800 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 flex items-center gap-6 h-10 overflow-x-auto text-sm">
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 whitespace-nowrap hover:text-emerald-400"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6h16.5M3.75 12h16.5M3.75 18h16.5"
              />
            </svg>
            Categories
          </button>
          <Link
            to="/"
            className="flex items-center whitespace-nowrap hover:text-emerald-400"
            aria-label="Home"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 12l8.954-8.955a1.5 1.5 0 0 1 2.122 0L22.25 12M4.5 9.75V21a.75.75 0 0 0 .75.75H9.75v-6a1.5 1.5 0 0 1 1.5-1.5h1.5a1.5 1.5 0 0 1 1.5 1.5v6h4.5a.75.75 0 0 0 .75-.75V9.75"
              />
            </svg>
          </Link>
          <Link to="/products" className="whitespace-nowrap hover:text-emerald-400">
            All Products
          </Link>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-40 flex ${open ? '' : 'pointer-events-none'}`}
      >
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`relative z-50 w-72 max-w-[80vw] h-full bg-white shadow-xl flex flex-col transition-transform duration-300 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-800">Categories</h2>
            <button
              onClick={() => setOpen(false)}
              className="text-slate-500 hover:text-slate-800 text-xl leading-none"
              aria-label="Close"
            >
              &times;
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            <Link
              to="/products"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              All Products
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/products?category=${c.id}`}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                {c.name}
              </Link>
            ))}
            {categories.length === 0 && (
              <p className="px-4 py-2 text-sm text-slate-400">No categories yet.</p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
