import { useState, useEffect } from "react"
import "./StudyMode.css"

export default function StudyMode({ cards, onExit }) {
  const [index, setIndex]   = useState(0)
  const [flipped, setFlipped] = useState(false)
  const done = index >= cards.length

  // Keyboard navigation
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") goNext()
      if (e.key === "ArrowLeft"  || e.key === "ArrowUp")   goPrev()
      if (e.key === " ") setFlipped(f => !f)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [index])

  function goNext() {
    setFlipped(false)
    setTimeout(() => setIndex(i => Math.min(i + 1, cards.length)), 300)
  }

  function goPrev() {
    setFlipped(false)
    setTimeout(() => setIndex(i => Math.max(i - 1, 0)), 300)
  }

  const progress = done ? 100 : (index / cards.length) * 100

  return (
    <div className="study-overlay">

      {/* Progress bar */}
      <div className="study-progress-bar" style={{ width: `${progress}%` }} />

      {/* Top bar */}
      <div className="study-topbar">
        <span className="study-title">Study Mode</span>
        <span className="study-counter">
          {done ? "Complete!" : `${index + 1} / ${cards.length}`}
        </span>
        <button className="study-exit" onClick={onExit}>✕ Exit</button>
      </div>

      {/* Done screen */}
      {done ? (
        <div className="study-done">
          <div className="study-done-emoji">🎉</div>
          <h2>Deck Complete!</h2>
          <p>You reviewed all {cards.length} cards.</p>
          <button className="study-done-btn" onClick={() => { setIndex(0); setFlipped(false); }}>
            ↺ Study Again
          </button>
          <button className="study-exit" onClick={onExit} style={{ marginTop: 8 }}>
            ← Back to deck
          </button>
        </div>
      ) : (
        <div className="study-card-area">

          {/* Flip card */}
          <div
            className={`study-flip-card ${flipped ? "flipped" : ""}`}
            onClick={() => setFlipped(f => !f)}
          >
            <div className="study-flip-card-inner">
              <div className="study-card-front">
                <div className="study-card-label">Question {index + 1}</div>
                <div className="study-card-text">{cards[index].front}</div>
                <div className="study-card-hint">tap or press Space to flip</div>
              </div>
              <div className="study-card-back">
                <div className="study-card-label">Answer</div>
                <div className="study-card-text">{cards[index].back}</div>
                <div className="study-card-hint">tap to flip back</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="study-nav">
            <button
              className="study-nav-btn"
              onClick={goPrev}
              disabled={index === 0}
            >←</button>
            <span className="study-nav-info">
              {index + 1} of {cards.length}
            </span>
            <button
              className="study-nav-btn"
              onClick={goNext}
            >{index === cards.length - 1 ? "✓" : "→"}</button>
          </div>

        </div>
      )}

      <div className="study-keyboard-hint">
        ← → to navigate • Space to flip • Esc to exit
      </div>

    </div>
  )
}