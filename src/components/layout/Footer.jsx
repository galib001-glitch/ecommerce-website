import { useSettings } from '../../context/SettingsContext'
import { FacebookIcon, WhatsAppIcon, whatsappLink } from './SocialIcons'

export default function Footer() {
  const { email, phones, facebookUrl, whatsappNumber, address } = useSettings()

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-10 grid gap-8 sm:grid-cols-4 text-sm">
        <div>
          <img src="/logo.png" alt="EROBOSHOP" className="h-10 w-auto object-contain mb-3" />
          <p>A student-run non-profit empowering the next generation through robotics.</p>
          {(facebookUrl || whatsappNumber) && (
            <div className="flex items-center gap-2 mt-4">
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center hover:bg-orange-600 transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
              {whatsappNumber && (
                <a
                  href={whatsappLink(whatsappNumber)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center hover:bg-orange-600 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>
        <div>
          <h3 className="text-white font-semibold mb-3">Contact</h3>
          <p>Email: {email || 'support@eroboshop.org'}</p>
          {phones?.length > 0 ? (
            phones.map((p) => (
              <p key={p}>
                Phone:{' '}
                <a href={`tel:${p.replace(/\s+/g, '')}`} className="hover:text-white">
                  {p}
                </a>
              </p>
            ))
          ) : (
            <p>Phone: coming soon</p>
          )}
          {whatsappNumber && (
            <p className="flex items-center gap-1.5 mt-1">
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <a
                href={whatsappLink(whatsappNumber)}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                {whatsappNumber}
              </a>
            </p>
          )}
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
            className="text-white font-medium hover:text-orange-400 hover:underline transition-colors"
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
            className="text-white font-medium hover:text-orange-400 hover:underline transition-colors"
          >
            Abdullah Al Galib Tonmoy
          </a>
        </p>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500 px-4">
        <p>A student-run, non-profit organization empowering students through robotics.</p>
        <p>&copy; {new Date().getFullYear()} EROBOSHOP. All rights reserved.</p>
      </div>
    </footer>
  )
}
