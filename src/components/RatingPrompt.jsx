import { useEffect, useState } from 'react'
import { checkRatingPrompt, dismissRatingPrompt, REVIEW_URL } from '../extension/rating.js'

export default function RatingPrompt() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let cancelled = false
    checkRatingPrompt()
      .then((due) => { if (!cancelled) setVisible(due) })
      .catch(() => undefined)
    return () => { cancelled = true }
  }, [])

  if (!visible) return null

  const close = () => {
    setVisible(false)
    dismissRatingPrompt().catch(() => undefined)
  }

  return (
    <div className="notice ratingPrompt" role="status">
      <span>
        Is Eclipser helping you focus?{' '}
        <a href={REVIEW_URL} target="_blank" rel="noreferrer" onClick={close}>
          Leave a review
        </a>
      </span>
      <button type="button" className="ratingClose" aria-label="Dismiss review request" onClick={close}>
        ×
      </button>
    </div>
  )
}
