import { useState } from 'react'
import { cloneSettings } from '../extension/presets.js'

export default function Pophead({ localSettings, persistSettings }) {
  const [mouseOver, setMouseOver] = useState(false)
  const active = localSettings.general.active
  const text = mouseOver ? (active ? 'PAUSE' : 'ACTIVATE!') : (active ? 'FOCUS IS A SUPERPOWER!' : 'PAUSED')
  const logo = mouseOver ? (active ? 'imgs/pause.png' : 'imgs/play.png') : 'imgs/Eclipser_logo.png'

  const toggleActive = () => {
    const next = cloneSettings(localSettings)
    next.general.active = !active
    void persistSettings(next)
  }

  return (
    <button
      id="pophead"
      className={active ? 'popheadActive' : 'popheadPaused'}
      type="button"
      aria-label={active ? 'Pause Eclipser' : 'Activate Eclipser'}
      onMouseEnter={() => setMouseOver(true)}
      onMouseLeave={() => setMouseOver(false)}
      onClick={toggleActive}
    >
      <span id="logoDiv">
        <img
          src={logo}
          id="logo"
          alt="Eclipser"
          className={!active && !mouseOver ? 'shadow halfOpacity' : 'shadow'}
        />
      </span>
      <span id="tagline" className={!active && !mouseOver ? 'shadow halfOpacity' : 'shadow'}>
        {text}
      </span>
    </button>
  )
}
