import type { Character, Item } from '../types'

const LS_CHARACTERS = 'dndc.characters'
const LS_ITEMS = 'dndc.items'
const LS_SESSION = 'dndc.session'

export function loadLocalCharacters(): Character[] {
  try {
    const raw = localStorage.getItem(LS_CHARACTERS)
    return raw ? (JSON.parse(raw) as Character[]) : []
  } catch {
    return []
  }
}

export function saveLocalCharacters(chars: Character[]) {
  localStorage.setItem(LS_CHARACTERS, JSON.stringify(chars))
}

export function loadLocalItems(): Item[] {
  try {
    const raw = localStorage.getItem(LS_ITEMS)
    return raw ? (JSON.parse(raw) as Item[]) : []
  } catch {
    return []
  }
}

export function saveLocalItems(items: Item[]) {
  localStorage.setItem(LS_ITEMS, JSON.stringify(items))
}

export function loadLocalSession(): { code: string; isHost: boolean } | null {
  try {
    const raw = localStorage.getItem(LS_SESSION)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveLocalSession(session: { code: string; isHost: boolean } | null) {
  if (session) localStorage.setItem(LS_SESSION, JSON.stringify(session))
  else localStorage.removeItem(LS_SESSION)
}
