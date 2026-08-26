import { useEffect, useState } from 'react'
import { downloadCSV } from '../../lib/csv'
import { formatBDT } from '../../lib/format'
import { deleteOrdersOlderThan, getAllOrders } from '../../lib/orders'

const DATA_RETENTION_MONTHS = 3

function startOfWeek(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = (day === 0 ? -6 : 1) - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-bold text-slate-800">{value}</p>
    </div>
  )
}

export default function AdminFinance() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [purgedCount, setPurgedCount] = useState(0)

  useEffect(() => {
    deleteOrdersOlderThan(DATA_RETENTION_MONTHS)
      .then((deleted) => {
        setPurgedCount(deleted)
        return getAllOrders()
      })
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-slate-500 text-sm">Loading...</p>

  const now = new Date()
  const weekStart = startOfWeek(now)
  const monthStart = startOfMonth(now)

  const dated = orders.filter((o) => o.createdAt?.toDate)
  const revenueOrders = dated.filter((o) => o.status !== 'cancelled')

  function sumSince(list, since, field) {
    return list
      .filter((o) => o.createdAt.toDate() >= since)
      .reduce((sum, o) => sum + (o[field] || 0), 0)
  }

  const weekRevenue = sumSince(revenueOrders, weekStart, 'total')
  const monthRevenue = sumSince(revenueOrders, monthStart, 'total')
  const allTimeRevenue = revenueOrders.reduce((s, o) => s + (o.total || 0), 0)

  const collectedOnline = revenueOrders.reduce(
    (s, o) => s + (o.paymentMethod === 'cod' ? o.advanceAmount || 0 : o.total || 0),
    0,
  )
  const dueOutstanding = revenueOrders.reduce(
    (s, o) => s + (o.paymentMethod === 'cod' ? o.dueOnDelivery || 0 : 0),
    0,
  )
  const cashOutCharges = revenueOrders.reduce((s, o) => s + (o.cashOutCharge || 0), 0)

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1
    return acc
  }, {})

  function handleDownloadReport(months) {
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - months)

    const periodOrders = revenueOrders.filter((o) => o.createdAt.toDate() >= cutoff)

    const byCustomer = new Map()
    periodOrders.forEach((o) => {
      const key = `${o.shipping?.name || 'Guest'}__${o.shipping?.phone || ''}`
      const entry = byCustomer.get(key) || {
        name: o.shipping?.name || 'Guest',
        phone: o.shipping?.phone || '',
        orders: 0,
        total: 0,
      }
      entry.orders += 1
      entry.total += o.total || 0
      byCustomer.set(key, entry)
    })

    const rows = Array.from(byCustomer.values())
      .sort((a, b) => b.total - a.total)
      .map((c) => [c.name, c.phone, c.orders, c.total])

    const grandTotal = rows.reduce((s, r) => s + r[3], 0)
    rows.push(['TOTAL', '', periodOrders.length, grandTotal])

    const today = new Date().toISOString().slice(0, 10)
    downloadCSV(
      `eroboshop-report-${months}month-${today}.csv`,
      ['Customer Name', 'Phone', 'Orders', 'Total Buy (BDT)'],
      rows,
    )
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-1">Finance</h1>
      <p className="text-sm text-slate-500 mb-4">
        Revenue totals exclude cancelled orders.
      </p>

      {purgedCount > 0 && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
          Removed {purgedCount} order{purgedCount === 1 ? '' : 's'} older than{' '}
          {DATA_RETENTION_MONTHS} months to keep order data light.
        </p>
      )}

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="This Week's Revenue" value={formatBDT(weekRevenue)} />
        <StatCard label="This Month's Revenue" value={formatBDT(monthRevenue)} />
        <StatCard label="All-Time Revenue" value={formatBDT(allTimeRevenue)} />
        <StatCard label="Collected Online" value={formatBDT(collectedOnline)} />
        <StatCard label="Due on Delivery (Outstanding)" value={formatBDT(dueOutstanding)} />
        <StatCard label="Cash Out Charges Collected" value={formatBDT(cashOutCharges)} />
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6">
        <h2 className="text-sm font-semibold text-slate-800 mb-1">
          Download Customer Report
        </h2>
        <p className="text-xs text-slate-500 mb-3">
          Spreadsheet (CSV) of customer name and total amount bought, for the
          selected period. Only the last {DATA_RETENTION_MONTHS} months of
          order data is kept — download regularly to keep your own records.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleDownloadReport(1)}
            className="text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-3 py-1.5 hover:bg-emerald-50"
          >
            Last 1 Month
          </button>
          <button
            onClick={() => handleDownloadReport(2)}
            className="text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-3 py-1.5 hover:bg-emerald-50"
          >
            Last 2 Months
          </button>
          <button
            onClick={() => handleDownloadReport(3)}
            className="text-xs font-medium text-emerald-700 border border-emerald-300 rounded px-3 py-1.5 hover:bg-emerald-50"
          >
            Last 3 Months (All)
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h2 className="text-sm font-semibold text-slate-800 mb-3">
          Orders by Status ({orders.length} total)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="text-center">
              <p className="text-lg font-bold text-slate-800">{count}</p>
              <p className="text-slate-500 capitalize">{status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
