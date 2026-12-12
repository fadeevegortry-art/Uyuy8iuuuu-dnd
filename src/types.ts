export type ItemKind = 'weapon' | 'armor' | 'potion' | 'artifact' | 'misc'
export type Rarity = 'common' | 'uncommon' | 'rare' | 'very-rare' | 'legendary'

export interface Item {
  id: string
  name: string
  kind: ItemKind
  rarity: Rarity
  weight: number
  description: string
  properties: string[]
  icon?: string
  createdAt: number
}

export interface Stats {
  str: number
  dex: number
  con: number
  int: number
  wis: number
  cha: number
}

export interface InventoryEntry {
  itemId: string
  qty: number
}

export interface Character {
  id: string
  name: string
  race: string
  klass: string
  level: number
  portrait?: string
  hp: { max: number; current: number; temp: number }
  ac: number
  speed: number
  initiative: number
  stats: Stats
  backstory: string
  inventory: InventoryEntry[]
  inventoryLimit: number
  sessionCode?: string
  updatedAt: number
}

export interface SessionInfo {
  code: string
  isHost: boolean
}

export type Screen =
  | 'menu'
  | 'characters'
  | 'editor'
  | 'items'
  | 'session'
  | 'settings'

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Обычный',
  uncommon: 'Необычный',
  rare: 'Редкий',
  'very-rare': 'Очень редкий',
  legendary: 'Легендарный',
}

export const KIND_LABEL: Record<ItemKind, string> = {
  weapon: 'Оружие',
  armor: 'Броня',
  potion: 'Зелье',
  artifact: 'Артефакт',
  misc: 'Разное',
}

export const RARITY_COLOR: Record<Rarity, string> = {
  common: '#b8b0a0',
  uncommon: '#5fa843',
  rare: '#4a90d9',
  'very-rare': '#a05ad9',
  legendary: '#e0913a',
}

export const STAT_LABEL: Record<keyof Stats, string> = {
  str: 'СИЛ',
  dex: 'ЛОВ',
  con: 'ТЕЛ',
  int: 'ИНТ',
  wis: 'МДР',
  cha: 'ХАР',
}

export function statMod(score: number): number {
  return Math.floor((score - 10) / 2)
}

export function modStr(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function makeCharacter(): Character {
  return {
    id: newId(),
    name: '',
    race: '',
    klass: '',
    level: 1,
    hp: { max: 10, current: 10, temp: 0 },
    ac: 10,
    speed: 30,
    initiative: 0,
    stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    backstory: '',
    inventory: [],
    inventoryLimit: 50,
    updatedAt: Date.now(),
  }
}
