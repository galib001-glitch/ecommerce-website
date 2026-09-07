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
      <nav className="bg-slate-900 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 flex items-center gap-5 sm:gap-6 h-10 overflow-x-auto text-sm">
          <Link
            to="/"
            className="flex items-center gap-1.5 whitespace-nowrap hover:text-orange-400 transition-colors"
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
            Home
          </Link>
          <Link to="/products" className="whitespace-nowrap hover:text-orange-400 transition-colors">
            All Products
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 whitespace-nowrap hover:text-orange-400 transition-colors"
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
            to="/book-workshop"
            className="flex items-center gap-1.5 whitespace-nowrap text-orange-400 hover:text-orange-300 transition-colors ml-auto"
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
                d="M4.5 3.75h15v11.25h-15z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 20.25h6M12 15v5.25M4.5 9h15"
              />
            </svg>
            Book a Workshop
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
              className="block px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-700"
            >
              All Products
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/products?category=${c.id}`}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-700"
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
