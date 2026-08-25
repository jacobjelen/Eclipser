import { useEffect, useRef, useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { cloneSettings } from '../extension/presets.js'

const SINGLE_CLICK_DELAY_MS = 300

export default function EditableTitle({ active, domainName, localSettings, onToggle, persistSettings, setKey }) {
  const storedTitle = String(localSettings.domains[domainName].sets[setKey].title)
  const [inputVisible, setInputVisible] = useState(false)
  const [draft, setDraft] = useState(storedTitle)
  const inputRef = useRef(null)
  const clickTimerRef = useRef(null)

  useEffect(() => {
    if (inputVisible) inputRef.current?.select()
  }, [inputVisible])

  useEffect(() => () => clearTimeout(clickTimerRef.current), [])

  const saveTitle = () => {
    const title = draft.trim() || storedTitle
    const next = cloneSettings(localSettings)
    next.domains[domainName].sets[setKey].title = title
    setInputVisible(false)
    void persistSettings(next)
  }

  if (inputVisible) {
    return (
      <input
        ref={inputRef}
        className="setRename"
        type="text"
        value={draft}
        maxLength={60}
        aria-label="Filter name"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={saveTitle}
        onKeyDown={(event) => {
          if (event.key === 'Enter') saveTitle()
          if (event.key === 'Escape') {
            setDraft(storedTitle)
            setInputVisible(false)
          }
        }}
      />
    )
  }

  const displayTitle = storedTitle.length <= 25 ? storedTitle : `${storedTitle.slice(0, 25)}…`
  return (
    <button
      className="setToggle"
      type="button"
      title="Single-click to toggle filtering. Double-click to rename."
      aria-label={active ? `Show ${storedTitle}` : `Hide ${storedTitle}`}
      aria-pressed={active}
      onClick={(event) => {
        clearTimeout(clickTimerRef.current)
        if (event.detail === 0) {
          onToggle()
          return
        }
        if (event.detail === 1) {
          clickTimerRef.current = setTimeout(onToggle, SINGLE_CLICK_DELAY_MS)
        }
      }}
      onDoubleClick={(event) => {
        event.preventDefault()
        clearTimeout(clickTimerRef.current)
        setDraft(storedTitle)
        setInputVisible(true)
      }}
    >
      <span className="setStatusIcon" aria-hidden="true">
        {active ? <FiEyeOff /> : <FiEye />}
      </span>
      <span className="setTitle">{displayTitle}</span>
    </button>
  )
}
