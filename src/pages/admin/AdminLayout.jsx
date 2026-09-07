import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const staffLinks = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/section', label: 'Section' },
  { to: '/admin/restock', label: 'Restock' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/projects', label: 'Custom Projects' },
  { to: '/admin/custom-orders', label: 'Custom Orders' },
  { to: '/admin/workshops', label: 'Workshops' },
  { to: '/admin/finance', label: 'Finance' },
]

const adminOnlyLinks = [
  { to: '/admin/banners', label: 'Banners' },
  { to: '/admin/settings', label: 'Settings' },
  { to: '/admin/team', label: 'Team' },
]

export default function AdminLayout() {
  const { isSuperAdmin } = useAuth()
  const links = isSuperAdmin ? [...staffLinks, ...adminOnlyLinks] : staffLinks

  return (
    <div className="grid sm:grid-cols-[190px_1fr] gap-4 sm:gap-6">
      <aside className="space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-sm ${
                isActive
                  ? 'bg-orange-50 text-orange-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  )
}
