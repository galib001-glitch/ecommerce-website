import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { subscribeToProject } from '../lib/projects'
import { STATUS_COLORS, STATUS_LABELS } from '../lib/projectStatus'
import { formatBDT } from '../lib/format'

export default function ProjectConfirmation() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToProject(id, (data) => {
      setProject(data)
      setLoading(false)
    })
    return unsubscribe
  }, [id])

  if (loading) return <p className="text-center py-16 text-slate-500">Loading...</p>

  if (!project) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">
          Project request not found
        </h1>
        <Link
          to="/"
          className="inline-block bg-emerald-600 text-white px-6 py-2 rounded-md hover:bg-emerald-700"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Project request received!
        </h1>
        <p className="text-slate-600">
          We'll call you at {project.contactPhone} to confirm the details.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 text-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-xs text-slate-500">{project.id}</span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              STATUS_COLORS[project.status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {STATUS_LABELS[project.status] || project.status}
          </span>
        </div>

        <h2 className="font-semibold text-slate-800 mb-1">{project.projectName}</h2>
        <p className="text-slate-600 whitespace-pre-line mb-3">
          {project.description}
        </p>

        {project.features && (
          <div className="mb-3">
            <p className="font-medium text-slate-700">Desired features</p>
            <p className="text-slate-600 whitespace-pre-line">{project.features}</p>
          </div>
        )}

        {project.deadline && (
          <p className="text-slate-600 mb-3">Deadline: {project.deadline}</p>
        )}

        {project.items?.length > 0 && (
          <div className="border-t border-slate-200 pt-3 mb-3">
            <p className="font-medium text-slate-700 mb-1">Attached products</p>
            <ul className="text-slate-600">
              {project.items.map((item, i) => (
                <li key={i}>
                  {item.name} — {formatBDT(item.price)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t border-slate-200 pt-3 text-slate-600">
          <p>{project.contactName}</p>
          <p>{project.contactPhone}</p>
          {project.contactAddress && <p>{project.contactAddress}</p>}
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        This page updates automatically as your project status changes.
      </p>

      <div className="text-center">
        <Link
          to="/"
          className="inline-block bg-emerald-600 text-white px-6 py-2 rounded-md hover:bg-emerald-700"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
