import { useEffect, useState } from 'react'
import {
  createBanner,
  deleteBanner,
  getBanners,
  updateBanner,
} from '../../lib/banners'

const emptyForm = { imageUrl: '', link: '' }

export default function AdminBanners() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  function refresh() {
    return getBanners().then(setBanners)
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    setError('')
    if (!form.imageUrl.trim()) {
      setError('Image URL is required.')
      return
    }
    const nextOrder = banners.length
      ? Math.max(...banners.map((b) => b.order ?? 0)) + 1
      : 0
    await createBanner({
      imageUrl: form.imageUrl.trim(),
      link: form.link.trim(),
      order: nextOrder,
    })
    setForm(emptyForm)
    refresh()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this banner?')) return
    await deleteBanner(id)
    refresh()
  }

  async function move(banner, direction) {
    const sorted = [...banners].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    const idx = sorted.findIndex((b) => b.id === banner.id)
    const swapWith = sorted[idx + direction]
    if (!swapWith) return
    await Promise.all([
      updateBanner(banner.id, { order: swapWith.order ?? 0 }),
      updateBanner(swapWith.id, { order: banner.order ?? 0 }),
    ])
    refresh()
  }

  const sorted = [...banners].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-1">
        Homepage Banners
      </h1>
      <p className="text-sm text-slate-500 mb-4">
        These rotate as the homepage hero (the "Flyer"). Add at least one to
        replace the default welcome banner.
      </p>

      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-lg p-4 mb-6 space-y-3 max-w-lg"
      >
        <input
          type="url"
          placeholder="Banner image URL"
          value={form.imageUrl}
          onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
        />
        <input
          type="url"
          placeholder="Link when clicked (optional)"
          value={form.link}
          onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="bg-emerald-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-700"
        >
          Add Banner
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : sorted.length === 0 ? (
        <p className="text-slate-500 text-sm">No banners yet.</p>
      ) : (
        <div className="space-y-3 max-w-lg">
          {sorted.map((b, i) => (
            <div
              key={b.id}
              className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-3"
            >
              <div className="w-24 h-12 bg-slate-100 rounded overflow-hidden shrink-0">
                <img src={b.imageUrl} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0 text-xs text-slate-500 truncate">
                {b.link || 'No link'}
              </div>
              <button
                onClick={() => move(b, -1)}
                disabled={i === 0}
                className="text-slate-500 hover:text-slate-800 disabled:opacity-30"
              >
                &uarr;
              </button>
              <button
                onClick={() => move(b, 1)}
                disabled={i === sorted.length - 1}
                className="text-slate-500 hover:text-slate-800 disabled:opacity-30"
              >
                &darr;
              </button>
              <button
                onClick={() => handleDelete(b.id)}
                className="text-sm text-red-500 hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
