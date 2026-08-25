export default function Menu({ localSettings, settingsVisible, setSettingsVisible }) {
  const className = localSettings.general.active ? '' : 'passive_all'
  return (
    <nav id="topMenu" className={className} aria-label="Eclipser sections">
      <button
        id="buttonFilter"
        className={`topButton ${settingsVisible ? 'tb_passive' : 'tb_active'}`}
        type="button"
        aria-pressed={!settingsVisible}
        onClick={() => setSettingsVisible(false)}
      >
        Filters
      </button>
      <button
        id="buttonSettings"
        className={`topButton ${settingsVisible ? 'tb_active' : 'tb_passive'}`}
        type="button"
        aria-pressed={settingsVisible}
        onClick={() => setSettingsVisible(true)}
      >
        Settings
      </button>
    </nav>
  )
}
