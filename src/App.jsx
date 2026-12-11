import { useCallback, useEffect, useMemo, useState } from 'react'
import './components/Eclipser.css'
import './fonts/DINPro.css'
import AddFilterButton from './components/AddFilterButton.jsx'
import DomainList from './components/DomainList.jsx'
import Footer from './components/Footer.jsx'
import Menu from './components/Menu.jsx'
import Pophead from './components/Pophead.jsx'
import RatingPrompt from './components/RatingPrompt.jsx'
import Settings from './components/Settings.jsx'
import { MessageType } from './extension/constants.js'
import { resolveDomain } from './extension/domains.js'
import { loadSettings, resetSettings, saveSettings } from './extension/storage.js'
import { messageActiveTab } from './extension/tabs.js'

export default function App() {
  const [localSettings, setLocalSettings] = useState(null)
  const [currentHostname, setCurrentHostname] = useState('')
  const [settingsVisible, setSettingsVisible] = useState(false)
  const [pageSupported, setPageSupported] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    Promise.all([
      loadSettings(),
      messageActiveTab(MessageType.GET_DOMAIN).catch(() => null),
    ])
      .then(([settings, hostname]) => {
        if (cancelled) return
        setLocalSettings(settings)
        setCurrentHostname(hostname ?? '')
        setPageSupported(Boolean(hostname))
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message)
      })

    return () => { cancelled = true }
  }, [])

  const persistSettings = useCallback(async (nextSettings) => {
    const previousSettings = localSettings
    setLocalSettings(nextSettings)
    setError('')
    try {
      await saveSettings(nextSettings)
      await messageActiveTab(MessageType.APPLY_SETTINGS).catch(() => undefined)
    } catch (saveError) {
      setError(saveError.message)
      setLocalSettings(previousSettings)
    }
  }, [localSettings])

  const handleReset = useCallback(async () => {
    setError('')
    try {
      const settings = await resetSettings()
      setLocalSettings(settings)
      await messageActiveTab(MessageType.APPLY_SETTINGS).catch(() => undefined)
    } catch (resetError) {
      setError(resetError.message)
    }
  }, [])

  const currentDomain = useMemo(
    () => localSettings ? resolveDomain(localSettings, currentHostname) : null,
    [currentHostname, localSettings],
  )

  if (!localSettings) {
    return <main className="body loading">{error || 'Loading Eclipser…'}</main>
  }

  return (
    <main className="body">
      <Pophead localSettings={localSettings} persistSettings={persistSettings} />
      <Menu
        localSettings={localSettings}
        settingsVisible={settingsVisible}
        setSettingsVisible={setSettingsVisible}
      />

      <section id="content">
        {error && <div className="errorBanner" role="alert">{error}</div>}
        {!settingsVisible && <RatingPrompt />}
        {!pageSupported && !settingsVisible && (
          <div className="notice">Open a normal website to add or preview filters.</div>
        )}

        {settingsVisible ? (
          <Settings
            localSettings={localSettings}
            persistSettings={persistSettings}
            onReset={handleReset}
          />
        ) : (
          <>
            <AddFilterButton pageSupported={pageSupported} />
            <DomainList
              currentDomain={currentDomain}
              localSettings={localSettings}
              persistSettings={persistSettings}
            />
          </>
        )}
      </section>
      <Footer />
    </main>
  )
}
