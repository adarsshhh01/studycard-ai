import { useState } from "react"
import "./FlipCard.css"

export default function FlipCard({ front, back, index }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div
      className={`flip-card ${flipped ? "flipped" : ""}`}
      onClick={() => setFlipped(!flipped)}
    >
      <div className="flip-card-inner">

        {/* Front */}
        <div className="flip-card-front">
          <div className="flip-card-label">Question {index + 1}</div>
          <div className="flip-card-text">{front}</div>
          <div className="flip-hint">tap to reveal answer →</div>
        </div>

        {/* Back */}
        <div className="flip-card-back">
          <div className="flip-card-label">Answer</div>
          <div className="flip-card-text">{back}</div>
          <div className="flip-hint">tap to flip back →</div>
        </div>

      </div>
    </div>
  )
}