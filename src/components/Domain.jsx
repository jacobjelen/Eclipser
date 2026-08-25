import { useState } from 'react'
import { FiChevronsDown, FiChevronsUp, FiCircle, FiSlash, FiTarget } from 'react-icons/fi'
import { cloneSettings } from '../extension/presets.js'
import Delete from './Delete.jsx'
import SetList from './SetList.jsx'
import UrlList from './UrlList.jsx'

export default function Domain({ domainName, expand = false, localSettings, persistSettings }) {
  const [expanded, setExpanded] = useState(expand)
  const [urlsVisible, setUrlsVisible] = useState(false)
  const domain = localSettings.domains[domainName]

  const statusIcon = domain.blocked
    ? <FiSlash id="iconBlocked" className="statusIcon" />
    : domain.active
      ? <FiTarget id="iconFiltered" className="statusIcon" />
      : <FiCircle id="iconPassive" className="statusIcon" />

  const cycleStatus = () => {
    const next = cloneSettings(localSettings)
    const updated = next.domains[domainName]
    if (updated.blocked) {
      updated.active = false
      updated.blocked = false
    } else if (updated.active) {
      updated.blocked = true
    } else {
      updated.active = true
      updated.blocked = false
    }
    void persistSettings(next)
  }

  return (
    <article className={`domainDiv ${localSettings.general.active ? '' : 'passive_all'}`}>
      <div className={`domainLine ${expanded ? 'domainLineExpanded' : ''}`}>
        <button
          className={`domainNameDiv ${domain.active ? '' : 'passive'}`}
          type="button"
          aria-label={`Change ${domainName} between filtered, blocked and off`}
          onClick={cycleStatus}
        >
          <span className="statusIconDiv">{statusIcon}</span>
          <span className="domainName">{domainName[0].toUpperCase()}{domainName.slice(1)}</span>
        </button>

        <div className="lineButtons">
          {domain.urls?.length > 1 && (
            <button
              className="urlButton"
              type="button"
              aria-label={`Choose ${domain.presetId ?? domainName} domain`}
              onClick={() => setUrlsVisible(!urlsVisible)}
            >
              URL
            </button>
          )}
          <Delete
            label={`Delete ${domainName}`}
            action={() => {
              const next = cloneSettings(localSettings)
              delete next.domains[domainName]
              void persistSettings(next)
            }}
          />
        </div>

        <button
          className={`domainArrowDiv ${domain.active ? '' : 'passive'}`}
          type="button"
          aria-label={expanded ? `Collapse ${domainName}` : `Expand ${domainName}`}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <FiChevronsUp /> : <FiChevronsDown />}
        </button>
      </div>

      {urlsVisible && (
        <UrlList
          domainName={domainName}
          localSettings={localSettings}
          persistSettings={persistSettings}
          setUrlsVisible={setUrlsVisible}
        />
      )}

      {expanded && (
        <SetList
          domainName={domainName}
          localSettings={localSettings}
          persistSettings={persistSettings}
        />
      )}
    </article>
  )
}
