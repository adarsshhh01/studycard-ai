import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Get or create a unique device ID
export function getDeviceId() {
  let id = localStorage.getItem("studycards_device_id")
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem("studycards_device_id", id)
  }
  return id
}

// Save a deck to Supabase
export async function saveDeck(cards, title = "My Deck") {
  const device_id = getDeviceId()
  const { error } = await supabase
    .from("decks")
    .insert({ device_id, title, cards })
  if (error) throw error
}

// Count how many decks this device has generated
export async function getDeckCount() {
  const device_id = getDeviceId()
  const { count, error } = await supabase
    .from("decks")
    .select("*", { count: "exact", head: true })
    .eq("device_id", device_id)
  if (error) throw error
  return count
}

// Mark device as subscribed
export async function markAsSubscribed() {
  const device_id = getDeviceId()
  const { error } = await supabase
    .from("subscribers")
    .upsert({ device_id, subscribed: true, created_at: new Date() })
  if (error) console.log("Subscriber save error:", error)
}

// Check if device is subscribed
export async function isSubscribed() {
  const device_id = getDeviceId()
  const { data, error } = await supabase
    .from("subscribers")
    .select("subscribed")
    .eq("device_id", device_id)
    .single()
  if (error) return false
  return data?.subscribed === true
}