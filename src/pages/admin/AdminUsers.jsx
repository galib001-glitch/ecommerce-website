import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { findUserByEmail, getUsersByRole, updateUserRole } from '../../lib/users'

export default function AdminUsers() {
  const { user, isServiceProvider } = useAuth()
  const [assistants, setAssistants] = useState([])
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const [searchEmail, setSearchEmail] = useState('')
  const [searchResult, setSearchResult] = useState(undefined) // undefined = not searched, null = not found
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  function refresh() {
    return Promise.all([
      getUsersByRole('assistant'),
      isServiceProvider ? getUsersByRole('admin') : Promise.resolve([]),
    ]).then(([a, ad]) => {
      setAssistants(a)
      setAdmins(ad)
    })
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function setRole(uid, role) {
    setBusyId(uid)
    try {
      await updateUserRole(uid, role)
      await refresh()
      setSearchResult((prev) => (prev && prev.id === uid ? { ...prev, role } : prev))
    } finally {
      setBusyId(null)
    }
  }

  async function handleSearch(e) {
    e.preventDefault()
    setSearchError('')
    const email = searchEmail.trim()
    if (!email) return
    setSearching(true)
    try {
      const found = await findUserByEmail(email)
      setSearchResult(found)
      if (!found) setSearchError('No account found with that email.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 mb-1">Team</h1>
        <p className="text-sm text-slate-500">
          Assistants can manage products, categories, orders, custom
          projects, and view Finance — without access to Banners, Settings,
          or this Team page.
          {isServiceProvider &&
            ' Admins have full access, but only a Service Provider can grant or revoke the admin role.'}
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-800 mb-2">
          Manage a Team Member
        </h2>
        <p className="text-xs text-slate-500 mb-2">
          The person must already have an account (ask them to sign up at{' '}
          <span className="font-mono">/register</span> first), then search
          for their email here to grant or revoke access.
        </p>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="email"
            placeholder="their@email.com"
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={searching}
            className="bg-emerald-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            {searching ? 'Searching...' : 'Find'}
          </button>
        </form>

        {searchError && <p className="text-sm text-red-600 mt-2">{searchError}</p>}

        {searchResult && (
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-3 mt-3 text-sm">
            <div className="flex-1 min-w-0">
              <p className="text-slate-800 font-medium">{searchResult.name}</p>
              <p className="text-slate-500">{searchResult.email}</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              {searchResult.id === user?.uid ? (
                <span className="text-xs text-slate-400">That's you</span>
              ) : searchResult.role === 'service_provider' ? (
                <span className="text-xs text-slate-400">Service Provider</span>
              ) : searchResult.role === 'admin' ? (
                isServiceProvider ? (
                  <button
                    onClick={() => setRole(searchResult.id, 'customer')}
                    disabled={busyId === searchResult.id}
                    className="text-xs font-medium text-red-600 border border-red-300 rounded px-3 py-1.5 hover:bg-red-50 disabled:opacity-40"
                  >
                    Remove Admin
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">Already an admin</span>
                )
              ) : searchResult.role === 'assistant' ? (
                <button
                  onClick={() => setRole(searchResult.id, 'customer')}
                  disabled={busyId === searchResult.id}
                  className="text-xs font-medium text-red-600 border border-red-300 rounded px-3 py-1.5 hover:bg-red-50 disabled:opacity-40"
                >
                  Remove Assistant
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setRole(searchResult.id, 'assistant')}
                    disabled={busyId === searchResult.id}
                    className="text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-3 py-1.5 hover:bg-emerald-50 disabled:opacity-40"
                  >
                    Make Assistant
                  </button>
                  {isServiceProvider && (
                    <button
                      onClick={() => setRole(searchResult.id, 'admin')}
                      disabled={busyId === searchResult.id}
                      className="text-xs font-medium text-indigo-700 border border-indigo-300 rounded px-3 py-1.5 hover:bg-indigo-50 disabled:opacity-40"
                    >
                      Make Admin
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {isServiceProvider && (
        <div>
          <h2 className="text-sm font-semibold text-slate-800 mb-2">Current Admins</h2>
          {loading ? (
            <p className="text-slate-500 text-sm">Loading...</p>
          ) : admins.length === 0 ? (
            <p className="text-slate-500 text-sm">No admins yet.</p>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg divide-y">
              {admins.map((u) => (
                <div key={u.id} className="flex items-center gap-3 p-3 text-sm">
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 font-medium">{u.name}</p>
                    <p className="text-slate-500">{u.email}</p>
                  </div>
                  <button
                    onClick={() => setRole(u.id, 'customer')}
                    disabled={busyId === u.id}
                    className="text-xs font-medium text-red-600 border border-red-300 rounded px-3 py-1.5 hover:bg-red-50 disabled:opacity-40"
                  >
                    Remove Admin
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-800 mb-2">
          Current Assistants
        </h2>
        {loading ? (
          <p className="text-slate-500 text-sm">Loading...</p>
        ) : assistants.length === 0 ? (
          <p className="text-slate-500 text-sm">No assistants yet.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg divide-y">
            {assistants.map((u) => (
              <div key={u.id} className="flex items-center gap-3 p-3 text-sm">
                <div className="flex-1 min-w-0">
                  <p className="text-slate-800 font-medium">{u.name}</p>
                  <p className="text-slate-500">{u.email}</p>
                </div>
                <button
                  onClick={() => setRole(u.id, 'customer')}
                  disabled={busyId === u.id}
                  className="text-xs font-medium text-red-600 border border-red-300 rounded px-3 py-1.5 hover:bg-red-50 disabled:opacity-40"
                >
                  Remove Assistant
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
