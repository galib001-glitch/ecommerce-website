import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../lib/categories'
import { deleteProduct, getAllProducts, updateProduct } from '../../lib/products'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)

  function refresh() {
    return getAllProducts().then(setProducts)
  }

  useEffect(() => {
    Promise.all([refresh(), getCategories().then(setCategories)]).finally(() =>
      setLoading(false),
    )
  }, [])

  async function handleFieldChange(id, field, value) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    )
    setSavingId(id)
    try {
      await updateProduct(id, { [field]: value })
    } finally {
      setSavingId(null)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return
    await deleteProduct(id)
    refresh()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-slate-800">Products</h1>
        <Link
          to="/admin/products/new"
          className="bg-orange-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-700"
        >
          + Add Product
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : products.length === 0 ? (
        <p className="text-slate-500 text-sm">No products yet.</p>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                <th className="p-2 font-medium">#</th>
                <th className="p-2 font-medium">Image</th>
                <th className="p-2 font-medium">Name</th>
                <th className="p-2 font-medium">Category</th>
                <th className="p-2 font-medium">Original (BDT)</th>
                <th className="p-2 font-medium">Price (BDT)</th>
                <th className="p-2 font-medium">Stock</th>
                <th className="p-2 font-medium">Featured</th>
                <th className="p-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="p-2 text-slate-400">{i + 1}</td>
                  <td className="p-2">
                    <div className="w-10 h-10 bg-slate-100 rounded overflow-hidden">
                      {p.images?.[0] && (
                        <img
                          src={p.images[0]}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </td>
                  <td className="p-2 max-w-[220px]">
                    <Link
                      to={`/admin/products/${p.id}`}
                      className="text-slate-800 hover:text-orange-700 line-clamp-1"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="p-2">
                    <select
                      value={p.categoryId || ''}
                      onChange={(e) => {
                        const cat = categories.find((c) => c.id === e.target.value)
                        handleFieldChange(p.id, 'categoryId', e.target.value)
                        handleFieldChange(p.id, 'categoryName', cat?.name || '')
                      }}
                      className="border border-slate-300 rounded px-2 py-1 text-sm"
                    >
                      <option value="">—</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min={0}
                      placeholder="—"
                      value={p.originalPrice ?? ''}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((row) =>
                            row.id === p.id
                              ? { ...row, originalPrice: e.target.value }
                              : row,
                          ),
                        )
                      }
                      onBlur={(e) =>
                        handleFieldChange(
                          p.id,
                          'originalPrice',
                          e.target.value ? Number(e.target.value) : null,
                        )
                      }
                      className="w-24 border border-slate-300 rounded px-2 py-1 text-sm"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min={0}
                      value={p.price ?? 0}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((row) =>
                            row.id === p.id
                              ? { ...row, price: e.target.value }
                              : row,
                          ),
                        )
                      }
                      onBlur={(e) =>
                        handleFieldChange(p.id, 'price', Number(e.target.value) || 0)
                      }
                      className="w-24 border border-slate-300 rounded px-2 py-1 text-sm"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min={0}
                      value={p.stock ?? 0}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((row) =>
                            row.id === p.id
                              ? { ...row, stock: e.target.value }
                              : row,
                          ),
                        )
                      }
                      onBlur={(e) =>
                        handleFieldChange(p.id, 'stock', Number(e.target.value) || 0)
                      }
                      className={`w-20 border rounded px-2 py-1 text-sm ${
                        (p.stock ?? 0) <= 0
                          ? 'border-red-300 text-red-600'
                          : 'border-slate-300'
                      }`}
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="checkbox"
                      checked={!!p.featured}
                      onChange={(e) =>
                        handleFieldChange(p.id, 'featured', e.target.checked)
                      }
                    />
                  </td>
                  <td className="p-2 text-right whitespace-nowrap">
                    {savingId === p.id && (
                      <span className="text-xs text-slate-400 mr-2">Saving...</span>
                    )}
                    <Link
                      to={`/admin/products/${p.id}`}
                      className="text-slate-600 hover:underline mr-3"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
