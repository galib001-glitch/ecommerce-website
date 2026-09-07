import { useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, getSettings, updateSettings } from '../../lib/settings'

export default function AdminSettings() {
  const [form, setForm] = useState(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getSettings()
      .then(setForm)
      .finally(() => setLoading(false))
  }, [])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setSaved(false)
  }

  function updatePhone(index, value) {
    setForm((f) => ({
      ...f,
      phones: f.phones.map((p, i) => (i === index ? value : p)),
    }))
    setSaved(false)
  }

  function addPhone() {
    setForm((f) => ({ ...f, phones: [...f.phones, ''] }))
  }

  function removePhone(index) {
    setForm((f) => ({ ...f, phones: f.phones.filter((_, i) => i !== index) }))
    setSaved(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await updateSettings({
        ...form,
        phones: form.phones.map((p) => p.trim()).filter(Boolean),
        bkashChargePercent: Number(form.bkashChargePercent) || 0,
        nagadChargePercent: Number(form.nagadChargePercent) || 0,
      })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-slate-500 text-sm">Loading...</p>

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-1">Site Settings</h1>
      <p className="text-sm text-slate-500 mb-4">
        Shown in the top bar and footer across the site.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block text-sm text-slate-600 mb-1">Contact email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Phone numbers</label>
          <div className="space-y-2">
            {form.phones.map((phone, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={phone}
                  onChange={(e) => updatePhone(i, e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removePhone(i)}
                  className="px-3 py-2 rounded-md text-sm text-red-600 border border-red-300 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addPhone}
            className="mt-2 text-sm font-medium text-orange-700 hover:underline"
          >
            + Add phone number
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">Facebook page URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => update('facebookUrl', e.target.value)}
              placeholder="https://facebook.com/yourpage"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">WhatsApp number</label>
            <input
              value={form.whatsappNumber}
              onChange={(e) => update('whatsappNumber', e.target.value)}
              placeholder="+8801XXXXXXXXX"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 -mt-2">
          Facebook and WhatsApp are shown as icon links in the top bar and
          footer. Include the country code for WhatsApp (e.g. +8801XXXXXXXXX).
        </p>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Address</label>
          <textarea
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
            rows={3}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">bKash number</label>
            <input
              value={form.bkashNumber}
              onChange={(e) => update('bkashNumber', e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Nagad number</label>
            <input
              value={form.nagadNumber}
              onChange={(e) => update('nagadNumber', e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 -mt-2">
          Shown to customers at checkout as the numbers to send bKash/Nagad
          payments to.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              bKash cash out charge (%)
            </label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={form.bkashChargePercent}
              onChange={(e) => update('bkashChargePercent', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Nagad cash out charge (%)
            </label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={form.nagadChargePercent}
              onChange={(e) => update('nagadChargePercent', e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 -mt-2">
          Added on top of what the customer pays via that method, to cover
          your cash-out fee. Set to 0 to charge nothing extra.
        </p>

        <div>
          <label className="block text-sm text-slate-600 mb-1">
            Scrolling announcement text
          </label>
          <input
            value={form.announcementText}
            onChange={(e) => update('announcementText', e.target.value)}
            placeholder="e.g. Free delivery this week only!"
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <p className="text-xs text-slate-500 mt-1">
            Scrolls across the top of every page. Leave blank to hide it.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-orange-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-orange-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {saved && <span className="text-sm text-orange-600">Saved!</span>}
        </div>
      </form>
    </div>
  )
}
