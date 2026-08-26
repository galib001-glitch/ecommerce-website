import { useEffect, useState } from 'react'
import { serverTimestamp } from 'firebase/firestore'
import { useNavigate, useParams } from 'react-router-dom'
import { getCategories } from '../../lib/categories'
import { createProduct, getProduct, updateProduct } from '../../lib/products'

const emptyForm = {
  name: '',
  originalPrice: '',
  price: '',
  stock: '',
  categoryId: '',
  description: '',
  featured: false,
}

export default function AdminProductForm() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [images, setImages] = useState([])
  const [imageUrlText, setImageUrlText] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!isNew)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories().then(setCategories)
  }, [])

  useEffect(() => {
    if (isNew) return
    getProduct(id).then((p) => {
      if (p) {
        setForm({
          name: p.name || '',
          originalPrice: p.originalPrice ?? '',
          price: p.price ?? '',
          stock: p.stock ?? '',
          categoryId: p.categoryId || '',
          description: p.description || '',
          featured: !!p.featured,
        })
        setImages(p.images || [])
      }
      setLoading(false)
    })
  }, [id, isNew])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function addImageUrls() {
    const urls = imageUrlText
      .split(/[\s,]+/)
      .map((u) => u.trim())
      .filter(Boolean)
    if (urls.length === 0) return
    setImages((prev) => [...prev, ...urls])
    setImageUrlText('')
  }

  function removeImage(url) {
    setImages((prev) => prev.filter((u) => u !== url))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.price || !form.categoryId) {
      setError('Name, price, and category are required.')
      return
    }
    if (form.originalPrice && Number(form.originalPrice) < Number(form.price)) {
      setError('Original price must be greater than or equal to the discounted price.')
      return
    }

    const category = categories.find((c) => c.id === form.categoryId)
    const data = {
      name: form.name.trim(),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      categoryId: form.categoryId,
      categoryName: category?.name || '',
      description: form.description.trim(),
      featured: form.featured,
      images,
    }

    setSaving(true)
    try {
      if (isNew) {
        await createProduct({ ...data, createdAt: serverTimestamp() })
      } else {
        await updateProduct(id, data)
      }
      navigate('/admin/products')
    } catch {
      setError('Could not save product. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-slate-500 text-sm">Loading...</p>

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">
        {isNew ? 'Add Product' : 'Edit Product'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-sm text-slate-600 mb-1">Product name</label>
          <input
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Original Price (BDT)
            </label>
            <input
              type="number"
              min={0}
              placeholder="Optional"
              value={form.originalPrice}
              onChange={(e) => update('originalPrice', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
            <p className="text-xs text-slate-500 mt-1">Leave blank if not discounted.</p>
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Discounted Price (BDT)
            </label>
            <input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Stock</label>
            <input
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => update('stock', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Category</label>
          <select
            value={form.categoryId}
            onChange={(e) => update('categoryId', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && (
            <p className="text-xs text-slate-500 mt-1">
              No categories yet — create one on the Categories page first.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            rows={4}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Images</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {images.map((url) => (
              <div key={url} className="relative w-20 h-20">
                <img
                  src={url}
                  alt=""
                  className="w-full h-full object-cover rounded border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs leading-5"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <textarea
              placeholder="Paste one image URL, or several (one per line, or separated by spaces/commas)"
              value={imageUrlText}
              onChange={(e) => setImageUrlText(e.target.value)}
              rows={2}
              className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addImageUrls}
              className="px-4 py-2 rounded-md text-sm font-medium text-slate-600 border border-slate-300 hover:bg-slate-100 self-start"
            >
              Add
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Paste one or several hosted image URLs (e.g. from imgbb.com or
            Postimages) and click Add — the first image becomes the main
            product photo.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => update('featured', e.target.checked)}
          />
          Show on homepage (featured)
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-emerald-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Product'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="px-5 py-2 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
