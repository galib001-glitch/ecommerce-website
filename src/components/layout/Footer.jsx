import { useSettings } from '../../context/SettingsContext'

export default function Footer() {
  const { email, phone, facebookUrl, address } = useSettings()

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-10 grid gap-8 sm:grid-cols-4 text-sm">
        <div>
          <h3 className="text-white font-semibold mb-3">Eroboshop</h3>
          <p>Your online store for great products at great prices.</p>
          {facebookUrl && (
            <a
              href={facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-3 hover:text-white"
            >
              Facebook
            </a>
          )}
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Contact</h3>
          <p>Email: {email || 'support@eroboshop.org'}</p>
          <p>Phone: {phone || 'coming soon'}</p>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Address</h3>
          <p className="whitespace-pre-line">{address || 'Coming soon'}</p>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Payment</h3>
          <p>Cash on Delivery</p>
          <p>bKash / Nagad (manual)</p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-6 px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
        <p className="text-sm text-slate-400">
          Owner:{' '}
          <a
            href="https://www.facebook.com/mohammad.esmail.960938"
            target="_blank"
            rel="noreferrer"
            className="text-white font-medium hover:text-emerald-400 hover:underline transition-colors"
          >
            Mohammad Esmail
          </a>
        </p>
        <p className="text-sm text-slate-400">
          Developed by{' '}
          <a
            href="https://www.linkedin.com/in/galib-1000x"
            target="_blank"
            rel="noreferrer"
            className="text-white font-medium hover:text-emerald-400 hover:underline transition-colors"
          >
            Abdullah Al Galib Tonmoy
          </a>
        </p>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500 px-4">
        <p>A non-profit organization for students, helping students in robotics.</p>
        <p>&copy; {new Date().getFullYear()} Eroboshop. All rights reserved.</p>
      </div>
    </footer>
  )
}
