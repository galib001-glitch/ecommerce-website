import { useEffect, useState } from 'react'
import {
  createCategory,
  deleteCategory,
  getCategories,
  reorderCategories,
  updateCategory,
} from '../../lib/categories'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [draggedId, setDraggedId] = useState(null)

  function refresh() {
    return getCategories().then(setCategories)
  }

  function handleDragStart(id) {
    setDraggedId(id)
  }

  function handleDragOver(e) {
    e.preventDefault()
  }

  function handleDrop(targetId) {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null)
      return
    }
    const list = [...categories]
    const fromIndex = list.findIndex((c) => c.id === draggedId)
    const toIndex = list.findIndex((c) => c.id === targetId)
    if (fromIndex === -1 || toIndex === -1) {
      setDraggedId(null)
      return
    }
    const [moved] = list.splice(fromIndex, 1)
    list.splice(toIndex, 0, moved)
    setCategories(list)
    setDraggedId(null)
    reorderCategories(list).catch(() => refresh())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!name.trim()) return
    await createCategory({ name: name.trim() })
    setName('')
    refresh()
  }

  async function handleSaveEdit(id) {
    if (!editingName.trim()) return
    await updateCategory(id, { name: editingName.trim() })
    setEditingId(null)
    refresh()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this category? Products in it will keep the old category id.')) return
    await deleteCategory(id)
    refresh()
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Categories</h1>

      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          className="border border-slate-300 rounded px-3 py-2 text-sm flex-1"
        />
        <button
          type="submit"
          className="bg-emerald-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-700"
        >
          Add
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg divide-y">
          {categories.map((c) => (
            <div
              key={c.id}
              draggable
              onDragStart={() => handleDragStart(c.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(c.id)}
              onDragEnd={() => setDraggedId(null)}
              className={`flex items-center justify-between p-3 ${
                draggedId === c.id ? 'opacity-40' : ''
              }`}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span
                  className="text-slate-400 cursor-grab select-none shrink-0"
                  title="Drag to reorder"
                >
                  ⠿
                </span>
                {editingId === c.id ? (
                  <input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="border border-slate-300 rounded px-2 py-1 text-sm flex-1 mr-2"
                    autoFocus
                  />
                ) : (
                  <span className="text-sm text-slate-800">{c.name}</span>
                )}
              </div>
              <div className="flex gap-3 text-sm shrink-0">
                {editingId === c.id ? (
                  <>
                    <button
                      onClick={() => handleSaveEdit(c.id)}
                      className="text-emerald-700 hover:underline"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-slate-500 hover:underline"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setEditingId(c.id)
                        setEditingName(c.name)
                      }}
                      className="text-slate-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <p className="p-3 text-sm text-slate-500">No categories yet.</p>
          )}
        </div>
      )}
    </div>
  )
}
