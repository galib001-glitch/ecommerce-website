import { useEffect, useState } from 'react'
import { formatBDT } from '../../lib/format'
import { deleteProject, getAllProjects, updateProjectStatus } from '../../lib/projects'
import { STATUS_LABELS } from '../../lib/projectStatus'

const STATUSES = Object.keys(STATUS_LABELS)

export default function AdminProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    getAllProjects()
      .then(setProjects)
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(id, status) {
    setBusyId(id)
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)))
    try {
      await updateProjectStatus(id, status)
    } finally {
      setBusyId(null)
    }
  }

  async function handleRemove(id) {
    if (!confirm('Permanently remove this project request?')) return
    setBusyId(id)
    try {
      await deleteProject(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Custom Projects</h1>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : projects.length === 0 ? (
        <p className="text-slate-500 text-sm">No project requests yet.</p>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-slate-200 rounded-lg p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs text-slate-500">{p.id}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={p.status}
                    onChange={(e) => handleStatusChange(p.id, e.target.value)}
                    disabled={busyId === p.id}
                    className="border border-slate-300 rounded px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleStatusChange(p.id, 'completed')}
                    disabled={busyId === p.id || p.status === 'completed'}
                    className="whitespace-nowrap text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-2 py-1 hover:bg-emerald-50 disabled:opacity-40"
                  >
                    Mark as Done
                  </button>
                  <button
                    onClick={() => handleRemove(p.id)}
                    disabled={busyId === p.id}
                    className="text-xs font-medium text-red-600 border border-red-300 rounded px-2 py-1 hover:bg-red-50 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <h2 className="font-semibold text-slate-800">{p.projectName}</h2>
              <p className="text-slate-600 whitespace-pre-line mb-2">
                {p.description}
              </p>

              {p.features && (
                <p className="text-slate-600 mb-2">
                  <span className="font-medium">Features:</span> {p.features}
                </p>
              )}

              {p.deadline && (
                <p className="text-slate-600 mb-2">Deadline: {p.deadline}</p>
              )}

              {p.items?.length > 0 && (
                <ul className="text-slate-600 mb-2">
                  {p.items.map((item, i) => (
                    <li key={i}>
                      {item.name} — {formatBDT(item.price)}
                    </li>
                  ))}
                </ul>
              )}

              <p className="text-slate-800 font-medium">
                {p.contactName} &middot; {p.contactPhone}
              </p>
              {p.contactAddress && (
                <p className="text-slate-600">{p.contactAddress}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
