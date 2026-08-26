import { useSettings } from '../../context/SettingsContext'

export default function TopBar() {
  const { email, phone, facebookUrl } = useSettings()

  return (
    <div className="hidden sm:block bg-slate-900 text-slate-300 text-xs">
      <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between">
        <span>Welcome to Eroboshop</span>
        <div className="flex items-center gap-4">
          {phone && <span>{phone}</span>}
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
              className="hover:text-white"
            >
              Facebook
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
