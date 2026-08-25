import { cloneSettings } from '../extension/presets.js'
import Delete from './Delete.jsx'
import EditableTitle from './EditableTitle.jsx'

export default function Set({ domainName, localSettings, persistSettings, setKey }) {
  const setSettings = localSettings.domains[domainName].sets[setKey]

  const toggleSet = () => {
    const next = cloneSettings(localSettings)
    next.domains[domainName].sets[setKey].active = !setSettings.active
    void persistSettings(next)
  }

  return (
    <div className={`setLine ${setSettings.active ? '' : 'passive'}`}>
      <EditableTitle
        active={setSettings.active}
        domainName={domainName}
        localSettings={localSettings}
        onToggle={toggleSet}
        persistSettings={persistSettings}
        setKey={setKey}
      />
      <div className="lineButtons">
        <Delete
          label={`Delete ${setSettings.title}`}
          action={() => {
            const next = cloneSettings(localSettings)
            delete next.domains[domainName].sets[setKey]
            void persistSettings(next)
          }}
        />
      </div>
    </div>
  )
}
