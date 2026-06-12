const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`;

function buildPrompt(text, subject, cardCount) {
  return `You are a flashcard generation engine for students.

Your task: Read the text below and generate exactly ${cardCount} flashcards.

Rules:
- Each flashcard must have a "front" (a clear question or term) and a "back" (a concise answer or explanation, max 2 sentences)
- Questions must test real understanding — NOT trivially obvious facts
- Do NOT number the cards
- Do NOT include cards that repeat the same concept
- If the text is too short to generate ${cardCount} unique cards, generate as many as possible
- Subject context: ${subject}

Respond ONLY with a valid JSON array. No explanation, no markdown, no backticks. Just the raw JSON.

Format:
[
  { "front": "question here", "back": "answer here" },
  { "front": "question here", "back": "answer here" }
]

Text to convert:
"""
${text.slice(0, 4000)}
"""`;
}

export async function generateFlashcards(text, subject, cardCount) {
  if (!text || text.trim().length < 50) {
    throw new Error("Text is too short. Paste at least a paragraph.");
  }

 const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_API_KEY
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt(text, subject, cardCount) }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 4096,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || "Gemini API call failed");
  }

  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!raw) throw new Error("No response from Gemini");

  const cleaned = raw.replace(/```json|```/g, "").trim();

  let cards;
  try {
    cards = JSON.parse(cleaned);
  } catch {
    throw new Error("Gemini returned invalid JSON. Try again.");
  }

  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error("No flashcards were generated. Try more detailed text.");
  }

  return cards.filter((c) => c.front && c.back).slice(0, cardCount);
}