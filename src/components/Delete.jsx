import { useState } from 'react'
import { FiCheckCircle, FiTrash2, FiXCircle } from 'react-icons/fi'

export default function Delete({ action, label = 'Delete' }) {
  const [confirmVisible, setConfirmVisible] = useState(false)

  if (!confirmVisible) {
    return (
      <button
        className="bin"
        type="button"
        aria-label={label}
        onClick={() => setConfirmVisible(true)}
      >
        <FiTrash2 />
      </button>
    )
  }

  return (
    <span className="deleteConfirm">
      <button
        className="bin confirmDelete"
        type="button"
        aria-label={`Confirm ${label.toLowerCase()}`}
        onClick={() => {
          action()
          setConfirmVisible(false)
        }}
      >
        <FiCheckCircle />
      </button>
      <button
        className="bin cancelDelete"
        type="button"
        aria-label="Cancel delete"
        onClick={() => setConfirmVisible(false)}
      >
        <FiXCircle />
      </button>
    </span>
  )
}
