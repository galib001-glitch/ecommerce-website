import { useSettings } from '../../context/SettingsContext'

export default function AnnouncementBar() {
  const { announcementText } = useSettings()

  if (!announcementText) return null

  const repeats = Array.from({ length: 8 })

  return (
    <div className="bg-emerald-600 text-white text-xs py-1.5 overflow-hidden whitespace-nowrap">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((half) => (
          <span key={half} className="flex shrink-0" aria-hidden={half === 1}>
            {repeats.map((_, i) => (
              <span key={i} className="px-6">
                {announcementText}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}
