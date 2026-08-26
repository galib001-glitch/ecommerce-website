import { createContext, useContext, useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, getSettings } from '../lib/settings'

const SettingsContext = createContext(DEFAULT_SETTINGS)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  useEffect(() => {
    getSettings()
      .then(setSettings)
      .catch(() => setSettings(DEFAULT_SETTINGS))
  }, [])

  return (
    <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
