import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { formatBDT } from '../lib/format'
import { getCustomOrdersForUser } from '../lib/customOrders'
import { getOrdersForUser } from '../lib/orders'
import { STATUS_COLORS, STATUS_LABELS } from '../lib/orderStatus'
import { getProjectsForUser } from '../lib/projects'
import {
  STATUS_COLORS as PROJECT_STATUS_COLORS,
  STATUS_LABELS as PROJECT_STATUS_LABELS,
} from '../lib/projectStatus'

export default function Account() {
  const { user, profile, resendVerificationEmail, changePassword } = useAuth()
  const [orders, setOrders] = useState([])
  const [projects, setProjects] = useState([])
  const [customOrders, setCustomOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [resent, setResent] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordChanged, setPasswordChanged] = useState(false)

  useEffect(() => {
    if (!user) return
    Promise.all([
      getOrdersForUser(user.uid),
      getProjectsForUser(user.uid),
      getCustomOrdersForUser(user.uid),
    ])
      .then(([o, p, c]) => {
        setOrders(o)
        setProjects(p)
        setCustomOrders(c)
      })
      .finally(() => setLoading(false))
  }, [user])

  async function handleResend() {
    await resendVerificationEmail()
    setResent(true)
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    setPasswordError('')
    setPasswordChanged(false)

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setPasswordSaving(true)
    try {
      await changePassword(currentPassword, newPassword)
      setPasswordChanged(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setPasswordError('Current password is incorrect.')
      } else {
        setPasswordError('Could not change password. Please try again.')
      }
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      {user && !user.emailVerified && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800 flex items-center justify-between gap-4">
          <span>Please verify your email address to secure your account.</span>
          {resent ? (
            <span className="text-amber-600 shrink-0">Verification email sent!</span>
          ) : (
            <button
              onClick={handleResend}
              className="shrink-0 font-medium text-amber-900 hover:underline"
            >
              Resend email
            </button>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h1 className="text-xl font-semibold text-slate-800 mb-2">My Account</h1>
        <p className="text-sm text-slate-600">{profile?.name}</p>
        <p className="text-sm text-slate-600">{user?.email}</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="font-semibold text-slate-800 mb-3">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
          <input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            required
          />
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            required
          />
          {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}
          {passwordChanged && (
            <p className="text-sm text-emerald-600">Password updated!</p>
          )}
          <button
            type="submit"
            disabled={passwordSaving}
            className="bg-emerald-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            {passwordSaving ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-semibold text-slate-800 mb-3">Order History</h2>
        {loading ? (
          <p className="text-slate-500 text-sm">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-slate-500 text-sm">You haven't placed any orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/order-confirmation/${order.id}`}
                className="block bg-white border border-slate-200 rounded-lg p-4 text-sm hover:border-emerald-300"
              >
                <div className="flex justify-between mb-2">
                  <span className="font-mono text-xs text-slate-500">
                    {order.id}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>
                <ul className="text-slate-600 mb-2">
                  {order.items?.map((item, i) => (
                    <li key={i}>
                      {item.name} &times; {item.qty}
                    </li>
                  ))}
                </ul>
                <p className="font-semibold text-slate-800">
                  Total: {formatBDT(order.total)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-semibold text-slate-800 mb-3">Custom Project Requests</h2>
        {loading ? (
          <p className="text-slate-500 text-sm">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="text-slate-500 text-sm">
            You haven't submitted any project requests yet.
          </p>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/project-confirmation/${project.id}`}
                className="block bg-white border border-slate-200 rounded-lg p-4 text-sm hover:border-emerald-300"
              >
                <div className="flex justify-between mb-2">
                  <span className="font-mono text-xs text-slate-500">
                    {project.id}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      PROJECT_STATUS_COLORS[project.status] ||
                      'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {PROJECT_STATUS_LABELS[project.status] || project.status}
                  </span>
                </div>
                <p className="font-semibold text-slate-800">{project.projectName}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-semibold text-slate-800 mb-3">Custom Orders</h2>
        {loading ? (
          <p className="text-slate-500 text-sm">Loading custom orders...</p>
        ) : customOrders.length === 0 ? (
          <p className="text-slate-500 text-sm">
            You haven't submitted any custom orders yet.
          </p>
        ) : (
          <div className="space-y-3">
            {customOrders.map((order) => (
              <Link
                key={order.id}
                to={`/custom-order-confirmation/${order.id}`}
                className="block bg-white border border-slate-200 rounded-lg p-4 text-sm hover:border-emerald-300"
              >
                <div className="flex justify-between mb-2">
                  <span className="font-mono text-xs text-slate-500">
                    {order.id}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      PROJECT_STATUS_COLORS[order.status] ||
                      'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {PROJECT_STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>
                <p className="font-semibold text-slate-800">
                  {order.items?.[0]?.productName}
                  {order.items?.length > 1 && ` + ${order.items.length - 1} more`}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
