import { useEffect, useState } from 'react'
import { FiCheckCircle, FiPlusCircle } from 'react-icons/fi'
import { MessageType } from '../extension/constants.js'
import { messageActiveTab } from '../extension/tabs.js'

export default function AddFilterButton({ pageSupported }) {
  const [selecting, setSelecting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!pageSupported) return
    messageActiveTab(MessageType.GET_SELECTION_STATE)
      .then(setSelecting)
      .catch(() => setSelecting(false))
  }, [pageSupported])

  const handleClick = async () => {
    setError('')
    try {
      if (selecting) {
        await messageActiveTab(MessageType.STOP_SELECTION)
        setSelecting(false)
      } else {
        await messageActiveTab(MessageType.START_SELECTION)
        window.close()
      }
    } catch (messageError) {
      setError(messageError.message)
    }
  }

  return (
    <>
      <button
        id={selecting ? 'buttonStop' : 'buttonNew'}
        className="filterButton"
        type="button"
        disabled={!pageSupported}
        onClick={handleClick}
      >
        <span className="statusIconDiv">
          {selecting ? <FiCheckCircle className="buttonIcon" /> : <FiPlusCircle className="buttonIcon" />}
        </span>
        <span className="filterButtonText">{selecting ? 'Stop Selecting' : 'Add New Filter'}</span>
      </button>
      {error && <div className="inlineError" role="alert">{error}</div>}
    </>
  )
}
