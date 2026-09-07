import { useEffect, useMemo, useState } from 'react'
import { getAllProducts, updateProduct } from '../../lib/products'

function sortFeatured(products) {
  return [...products].sort((a, b) => {
    const aHas = typeof a.sectionOrder === 'number'
    const bHas = typeof b.sectionOrder === 'number'
    if (aHas && bHas) return a.sectionOrder - b.sectionOrder
    if (aHas) return -1
    if (bHas) return 1
    return 0
  })
}

export default function AdminSection() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [savingId, setSavingId] = useState(null)

  function refresh() {
    return getAllProducts().then(setProducts)
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  const featured = useMemo(
    () => sortFeatured(products.filter((p) => p.featured)),
    [products],
  )

  const filteredAll = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => p.name?.toLowerCase().includes(q))
  }, [products, search])

  async function setFeatured(product, isFeatured) {
    setSavingId(product.id)
    try {
      if (isFeatured) {
        const maxOrder = featured.reduce(
          (max, p) =>
            typeof p.sectionOrder === 'number' ? Math.max(max, p.sectionOrder) : max,
          -1,
        )
        await updateProduct(product.id, { featured: true, sectionOrder: maxOrder + 1 })
      } else {
        await updateProduct(product.id, { featured: false })
      }
      await refresh()
    } finally {
      setSavingId(null)
    }
  }

  async function move(index, direction) {
    const target = index + direction
    if (target < 0 || target >= featured.length) return
    const a = featured[index]
    const b = featured[target]
    const aOrder = typeof a.sectionOrder === 'number' ? a.sectionOrder : index
    const bOrder = typeof b.sectionOrder === 'number' ? b.sectionOrder : target
    setSavingId(a.id)
    try {
      await Promise.all([
        updateProduct(a.id, { sectionOrder: bOrder }),
        updateProduct(b.id, { sectionOrder: aOrder }),
      ])
      await refresh()
    } finally {
      setSavingId(null)
    }
  }

  function handlePrint() {
    window.print()
  }

  if (loading) return <p className="text-slate-500 text-sm">Loading...</p>

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Section</h1>
          <p className="text-sm text-slate-500">
            Choose which products appear in the homepage Featured Products
            row, set their order, and export a printable catalog.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="bg-slate-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-800 shrink-0"
        >
          Export / Print Catalog
        </button>
      </div>

      <div>
        <h2 className="font-semibold text-slate-800 mb-3">
          Featured Section ({featured.length})
        </h2>
        {featured.length === 0 ? (
          <p className="text-slate-500 text-sm">
            No products in the section yet — add some from the list below.
          </p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                  <th className="p-2 font-medium">#</th>
                  <th className="p-2 font-medium">Image</th>
                  <th className="p-2 font-medium">Name</th>
                  <th className="p-2 font-medium">Order</th>
                  <th className="p-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {featured.map((p, i) => (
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
                    <td className="p-2 max-w-[260px]">
                      <span className="text-slate-800 line-clamp-1">{p.name}</span>
                      {savingId === p.id && (
                        <span className="text-xs text-slate-400 ml-2">Saving...</span>
                      )}
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => move(i, -1)}
                          disabled={i === 0}
                          className="w-7 h-7 rounded border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          aria-label="Move up"
                        >
                          &uarr;
                        </button>
                        <button
                          onClick={() => move(i, 1)}
                          disabled={i === featured.length - 1}
                          className="w-7 h-7 rounded border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          aria-label="Move down"
                        >
                          &darr;
                        </button>
                      </div>
                    </td>
                    <td className="p-2 text-right">
                      <button
                        onClick={() => setFeatured(p, false)}
                        className="text-red-500 hover:underline text-sm"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-800">
            All Products ({filteredAll.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="border border-slate-300 rounded-md px-3 py-1.5 text-sm w-56"
          />
        </div>
        {filteredAll.length === 0 ? (
          <p className="text-slate-500 text-sm">No products found.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                  <th className="p-2 font-medium">#</th>
                  <th className="p-2 font-medium">Image</th>
                  <th className="p-2 font-medium">Name</th>
                  <th className="p-2 font-medium">In Section</th>
                </tr>
              </thead>
              <tbody>
                {filteredAll.map((p, i) => (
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
                    <td className="p-2 max-w-[300px]">
                      <span className="text-slate-800 line-clamp-1">{p.name}</span>
                    </td>
                    <td className="p-2">
                      <input
                        type="checkbox"
                        checked={!!p.featured}
                        disabled={savingId === p.id}
                        onChange={(e) => setFeatured(p, e.target.checked)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Print-only catalog: all products, image + name + blank price line. */}
      <div id="print-catalog" className="hidden">
        <h1 className="text-2xl font-bold mb-1">EROBOSHOP Product Catalog</h1>
        <p className="text-sm text-slate-500 mb-6">
          {new Date().toLocaleDateString()}
        </p>
        <div className="grid grid-cols-3 gap-4">
          {products.map((p, i) => (
            <div
              key={p.id}
              className="border border-slate-300 rounded-lg p-3 break-inside-avoid"
            >
              <div className="w-full aspect-square bg-slate-100 rounded overflow-hidden mb-2 flex items-center justify-center">
                {p.images?.[0] ? (
                  <img
                    src={p.images[0]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-slate-400">No image</span>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-0.5">#{i + 1}</p>
              <p className="text-sm font-medium leading-snug mb-2">{p.name}</p>
              <p className="text-sm border-t border-dashed border-slate-300 pt-1">
                Price: _______________
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
