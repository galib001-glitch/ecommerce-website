import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useProjectCart } from '../../context/ProjectCartContext'

function ProfileMenu({ user, isStaff, logout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [open])

  if (!user) {
    return (
      <Link to="/login" className="text-sm text-slate-700 hover:text-orange-600">
        Sign in
      </Link>
    )
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-sm text-slate-700 hover:text-orange-600"
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0"
          />
        </svg>
        Profile
      </button>
      {open && (
        <div className="absolute right-0 bg-white border border-slate-200 rounded-md shadow-lg py-1 w-40 z-20">
          <Link
            to="/account"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            My Account
          </Link>
          {isStaff && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Admin
            </Link>
          )}
          <button
            onClick={() => {
              setOpen(false)
              logout()
            }}
            className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

export default function Header() {
  const { count } = useCart()
  const { count: projectCount } = useProjectCart()
  const { user, isStaff, logout } = useAuth()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/products?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src="/logo.png" alt="EROBOSHOP" className="h-12 w-auto object-contain" />
        </Link>

        <div className="sm:hidden ml-auto"><ProfileMenu user={user} isStaff={isStaff} logout={logout} /></div>

        <form
          onSubmit={handleSearch}
          className="flex-1 min-w-[200px] flex order-3 sm:order-none"
        >
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-slate-300 rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button
            type="submit"
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 rounded-r-md text-sm font-medium"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-4 shrink-0 ml-auto sm:ml-0">
          <div className="hidden sm:block"><ProfileMenu user={user} isStaff={isStaff} logout={logout} /></div>

          <Link
            to="/make-project"
            className="relative flex items-center gap-1.5 bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 text-sm font-medium px-2.5 sm:px-3 py-1.5 rounded-full"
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
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            <span className="hidden md:inline">Custom Project</span>
            {projectCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">
                {projectCount}
              </span>
            )}
          </Link>

          <Link
            to="/custom-order"
            className="flex items-center gap-1.5 bg-sky-50 border border-sky-300 text-sky-800 hover:bg-sky-100 text-sm font-medium px-2.5 sm:px-3 py-1.5 rounded-full"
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
                d="M9 12h6m-6 4h6M7.5 4.5h9A1.5 1.5 0 0 1 18 6v13.5l-3-2-3 2-3-2-3 2V6a1.5 1.5 0 0 1 1.5-1.5Z"
              />
            </svg>
            <span className="hidden md:inline">Custom Order</span>
          </Link>

          <Link
            to="/cart"
            className="relative flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-2.5 sm:px-3 py-1.5 rounded-full"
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
                d="M2.25 3h1.5l1.5 13.5h13.5l1.5-9H6"
              />
              <circle cx="9" cy="20" r="1" fill="currentColor" stroke="none" />
              <circle cx="18" cy="20" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span className="hidden md:inline">Cart</span>
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-white text-orange-700 text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
