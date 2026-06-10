import { useState, useEffect } from "react"
import { generateFlashcards } from "../lib/gemini"
import { saveDeck, getDeckCount, isSubscribed } from "../lib/supabase"

const FREE_LIMIT = 3

export function useFlashcards() {
  const [cards, setCards]           = useState([])
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)
  const [limitReached, setLimitReached] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    isSubscribed().then(setSubscribed)
  }, [])

  async function generate(text, subject, cardCount) {
    setLoading(true)
    setError(null)
    setCards([])
    setLimitReached(false)

    try {
      if (!subscribed) {
        const count = await getDeckCount()
        if (count >= FREE_LIMIT) {
          setLimitReached(true)
          setLoading(false)
          return
        }
      }

      const result = await generateFlashcards(text, subject, cardCount)
      setCards(result)
      await saveDeck(result, subject + " Deck")

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { cards, loading, error, limitReached, subscribed, setSubscribed, generate }
}