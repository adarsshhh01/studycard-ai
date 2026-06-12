import { openRazorpay } from "./lib/payment"
import { markAsSubscribed } from "./lib/supabase"
import { generatePDF } from "./lib/generatePDF"
import { useState } from "react"
import "./App.css"
import { useFlashcards } from "./hooks/useFlashcards"
import FlipCard from "./components/FlipCard"
import StudyMode from "./components/StudyMode"

export default function App() {
  const [text, setText] = useState("")
  const [subject, setSubject] = useState("General")
  const [cardCount, setCardCount] = useState(10)
  const [studyMode, setStudyMode] = useState(false)
  const { cards, loading, error, limitReached, subscribed, setSubscribed, generate } = useFlashcards()

  function handleGenerate() {
    generate(text, subject, cardCount)
  }

  return (
    <div className="root">

      {/* Study Mode Overlay */}
      {studyMode && (
        <StudyMode cards={cards} onExit={() => setStudyMode(false)} />
      )}

      {/* Navbar */}
      <nav className="nav">
        <div className="logo">
          <div className="logo-icon">🃏</div>
          <span className="logo-text">StudyCards <span>AI</span></span>
        </div>
        <div className="nav-right">
          <button className="btn-ghost">Sign in</button>
          <button className="btn-primary">Get started — ₹79/mo</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-left">
          <div className="badge">✦ Powered by Gemini 2.5 Flash</div>
          <h1>Paste text.<br /><span>Get flashcards.</span><br />Study smarter.</h1>
          <p>Drop any chapter, lecture notes, or Wikipedia paste. StudyCards AI turns it into a ready-to-study deck in 10 seconds — not hours.</p>

          <div className="stats-row">
            <div className="stat">
              <div className="stat-num">10s</div>
              <div className="stat-label">to generate</div>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <div className="stat-num">40+</div>
              <div className="stat-label">cards per deck</div>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <div className="stat-num">₹79</div>
              <div className="stat-label">per month</div>
            </div>
          </div>
        </div>

        <div className="hero-right">
          {/* Input Card */}
          <div className="input-card">
            <div className="input-card-header">
              <span className="input-card-title">Generate your deck</span>
              <span className="free-badge">3 free decks</span>
            </div>

            <textarea
              rows={7}
              placeholder="Paste your chapter, notes, or any text here…"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 5000))}
            />

            <div className="char-count">{text.length} / 5000</div>

            {/* Subject Selector */}
            <div className="field-row">
              <label>Subject</label>
              <div className="subject-pills">
                {["General", "Biology", "History", "Physics", "Math", "CS"].map(s => (
                  <button
                    key={s}
                    className={`pill ${subject === s ? "pill-active" : ""}`}
                    onClick={() => setSubject(s)}
                  >{s}</button>
                ))}
              </div>
            </div>

            {/* Card Count Slider */}
            <div className="field-row">
              <label>Cards — <strong>{cardCount}</strong></label>
              <input
                type="range"
                min={5}
                max={40}
                step={5}
                value={cardCount}
                onChange={(e) => setCardCount(Number(e.target.value))}
                className="slider"
              />
              <div className="slider-labels">
                <span>5</span><span>40</span>
              </div>
            </div>

            <button
              className="btn-generate"
              disabled={text.trim().length < 20 || loading}
              onClick={handleGenerate}
            >
              {loading
                ? "⏳ Generating your deck..."
                : text.trim().length < 20
                ? "Paste some text to start"
                : "✦ Generate Flashcards"}
            </button>

            {/* Error Message */}
           {error && (
  <p style={{ color: "#ff6b6b", marginTop: "12px", fontSize: "14px" }}>
    ⚠ {error}
  </p>
)}

{limitReached && (
  <div style={{
    marginTop: "16px",
    background: "rgba(255,107,107,0.1)",
    border: "1px solid rgba(255,107,107,0.3)",
    borderRadius: "10px",
    padding: "16px"
  }}>
    <p style={{ color: "#ff6b6b", fontWeight: "700", marginBottom: "6px" }}>
      🔒 You've used your 3 free decks!
    </p>
    <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px" }}>
      Upgrade to StudyCards AI Pro for unlimited decks — ₹79/month
    </p>
    <button
  onClick={() => openRazorpay({
    onSuccess: async () => {
      await markAsSubscribed()
      setSubscribed(true)
    }
  })}
  style={{
    marginTop: "12px",
    background: "#00e5a0",
    color: "#000",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    fontWeight: "700",
    cursor: "pointer",
    fontSize: "13px"
  }}
>
  ✦ Upgrade to Pro — ₹79/mo
</button>
  </div>
)}
          </div>
        </div>
      </section>

      {/* Cards Result Section */}
      {cards.length > 0 && (
        <section className="results-section">

          {/* Study Mode Button */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "32px",
            padding: "0"
          }}>
            <h2 style={{
              color: "#fff",
              fontSize: "24px",
              fontWeight: "700"
            }}>
              {cards.length} cards generated ✦
            </h2>
<div style={{ display: "flex", gap: "12px" }}>
  <button
    onClick={() => setStudyMode(true)}
    style={{
      background: "#00e5a0",
      color: "#000",
      border: "none",
      padding: "12px 24px",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "700",
      cursor: "pointer"
    }}
  >
    ▶ Study Mode
  </button>
  <button
    onClick={() => generatePDF(cards, "My Flashcard Deck")}
    style={{
      background: "transparent",
      color: "#00e5a0",
      border: "1px solid #00e5a0",
      padding: "12px 24px",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "700",
      cursor: "pointer"
    }}
  >
    ↓ Download PDF
  </button>
</div>
          </div>

          <div className="cards-grid">
            {cards.map((card, i) => (
              <FlipCard
                key={i}
                index={i}
                front={card.front}
                back={card.back}
              />
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="how-section">
        <h2>How it works</h2>
        <div className="steps-row">
          <div className="step">
            <div className="step-num">01</div>
            <div className="step-title">Paste your text</div>
            <div className="step-desc">Any chapter, notes, or article. Up to 5000 characters.</div>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-num">02</div>
            <div className="step-title">AI generates cards</div>
            <div className="step-desc">Gemini extracts key concepts and builds Q&A pairs.</div>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-num">03</div>
            <div className="step-title">Study & export</div>
            <div className="step-desc">Flip cards on screen, swipe on mobile, or download as PDF.</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <span>© 2026 StudyCards AI</span>
        <span>Made for students, by a student</span>
      </footer>

    </div>
  )
}
