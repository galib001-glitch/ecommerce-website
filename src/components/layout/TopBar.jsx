import { useSettings } from '../../context/SettingsContext'
import { FacebookIcon, WhatsAppIcon, whatsappLink } from './SocialIcons'

export default function TopBar() {
  const { email, phones, facebookUrl, whatsappNumber } = useSettings()

  return (
    <div className="hidden sm:block bg-slate-900 text-slate-300 text-xs">
      <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between">
        <span>Welcome to EROBOSHOP</span>
        <div className="flex items-center gap-4">
          {phones?.map((p) => (
            <a key={p} href={`tel:${p.replace(/\s+/g, '')}`} className="hover:text-white">
              {p}
            </a>
          ))}
          {email && (
            <a href={`mailto:${email}`} className="hover:text-white">
              {email}
            </a>
          )}
          {facebookUrl && (
            <a
              href={facebookUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="hover:text-orange-400"
            >
              <FacebookIcon />
            </a>
          )}
          {whatsappNumber && (
            <a
              href={whatsappLink(whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="hover:text-orange-400"
            >
              <WhatsAppIcon />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
