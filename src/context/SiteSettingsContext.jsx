import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getSiteSettings } from '../lib/api'

const SiteSettingsContext = createContext({
  logoUrl: '',
  loading: true,
  refresh: async () => {},
})

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const next = await getSiteSettings()
    setSettings(next || {})
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Keep the browser tab icon in step with the club logo.
  useEffect(() => {
    const link = document.querySelector('link[rel="icon"]')
    if (!link) return
    link.href = settings.logoUrl || `${import.meta.env.BASE_URL}favicon.svg`
  }, [settings.logoUrl])

  const value = useMemo(
    () => ({
      logoUrl: settings.logoUrl || '',
      updatedAt: settings.updatedAt || null,
      loading,
      refresh,
    }),
    [settings, loading, refresh],
  )

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext)
}
