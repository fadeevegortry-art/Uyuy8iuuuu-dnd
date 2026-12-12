import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { LANGS, en, ru } from './i18n-dicts/en-ru'
import type { Lang } from './i18n-dicts/en-ru'
import type { Dict } from './i18n-dicts/en-ru'
import { es, fr, de, pt, it, zh } from './i18n-dicts/rest'

export type { Lang }
export { LANGS }

const dict: Record<Lang, Dict> = { en, ru, es, fr, de, pt, it, zh }

const LS_LANG = 'dndc.lang'

export const RARITY_KEYS = ['rarityCommon', 'rarityUncommon', 'rarityRare', 'rarityVeryRare', 'rarityLegendary'] as const
export const KIND_KEYS = ['kindWeapon', 'kindArmor', 'kindPotion', 'kindArtifact', 'kindMisc'] as const
export const STAT_KEYS = ['statStr', 'statDex', 'statCon', 'statInt', 'statWis', 'statCha'] as const

const enExtra: Dict = {
  rarityCommon: 'Common',
  rarityUncommon: 'Uncommon',
  rarityRare: 'Rare',
  rarityVeryRare: 'Very rare',
  rarityLegendary: 'Legendary',
  kindWeapon: 'Weapon',
  kindArmor: 'Armor',
  kindPotion: 'Potion',
  kindArtifact: 'Artifact',
  kindMisc: 'Misc',
  statStr: 'STR',
  statDex: 'DEX',
  statCon: 'CON',
  statInt: 'INT',
  statWis: 'WIS',
  statCha: 'CHA',
}

const ruExtra: Dict = {
  rarityCommon: 'Обычный',
  rarityUncommon: 'Необычный',
  rarityRare: 'Редкий',
  rarityVeryRare: 'Очень редкий',
  rarityLegendary: 'Легендарный',
  kindWeapon: 'Оружие',
  kindArmor: 'Броня',
  kindPotion: 'Зелье',
  kindArtifact: 'Артефакт',
  kindMisc: 'Разное',
  statStr: 'СИЛ',
  statDex: 'ЛОВ',
  statCon: 'ТЕЛ',
  statInt: 'ИНТ',
  statWis: 'МДР',
  statCha: 'ХАР',
}

const esExtra: Dict = {
  rarityCommon: 'Común',
  rarityUncommon: 'Poco común',
  rarityRare: 'Raro',
  rarityVeryRare: 'Muy raro',
  rarityLegendary: 'Legendario',
  kindWeapon: 'Arma',
  kindArmor: 'Armadura',
  kindPotion: 'Poción',
  kindArtifact: 'Artefacto',
  kindMisc: 'Vario',
  statStr: 'FUE',
  statDex: 'DES',
  statCon: 'CON',
  statInt: 'INT',
  statWis: 'SAB',
  statCha: 'CAR',
}

const frExtra: Dict = {
  rarityCommon: 'Commun',
  rarityUncommon: 'Peu commun',
  rarityRare: 'Rare',
  rarityVeryRare: 'Très rare',
  rarityLegendary: 'Légendaire',
  kindWeapon: 'Arme',
  kindArmor: 'Armure',
  kindPotion: 'Potion',
  kindArtifact: 'Artefact',
  kindMisc: 'Divers',
  statStr: 'FOR',
  statDex: 'DEX',
  statCon: 'CON',
  statInt: 'INT',
  statWis: 'SAG',
  statCha: 'CHA',
}

const deExtra: Dict = {
  rarityCommon: 'Gewöhnlich',
  rarityUncommon: 'Ungewöhnlich',
  rarityRare: 'Selten',
  rarityVeryRare: 'Sehr selten',
  rarityLegendary: 'Legendär',
  kindWeapon: 'Waffe',
  kindArmor: 'Rüstung',
  kindPotion: 'Trank',
  kindArtifact: 'Artefakt',
  kindMisc: 'Sonstiges',
  statStr: 'STÄ',
  statDex: 'GES',
  statCon: 'KON',
  statInt: 'INT',
  statWis: 'WEI',
  statCha: 'CHA',
}

const ptExtra: Dict = {
  rarityCommon: 'Comum',
  rarityUncommon: 'Incomum',
  rarityRare: 'Raro',
  rarityVeryRare: 'Muito raro',
  rarityLegendary: 'Lendário',
  kindWeapon: 'Arma',
  kindArmor: 'Armadura',
  kindPotion: 'Poção',
  kindArtifact: 'Artefato',
  kindMisc: 'Variado',
  statStr: 'FOR',
  statDex: 'DES',
  statCon: 'CON',
  statInt: 'INT',
  statWis: 'SAB',
  statCha: 'CAR',
}

const itExtra: Dict = {
  rarityCommon: 'Comune',
  rarityUncommon: 'Non comune',
  rarityRare: 'Raro',
  rarityVeryRare: 'Molto raro',
  rarityLegendary: 'Leggendario',
  kindWeapon: 'Arma',
  kindArmor: 'Armatura',
  kindPotion: 'Pozione',
  kindArtifact: 'Artefatto',
  kindMisc: 'Varie',
  statStr: 'FOR',
  statDex: 'DES',
  statCon: 'COS',
  statInt: 'INT',
  statWis: 'SAG',
  statCha: 'CAR',
}

const zhExtra: Dict = {
  rarityCommon: '常见',
  rarityUncommon: '非普通',
  rarityRare: '稀有',
  rarityVeryRare: '非常稀有',
  rarityLegendary: '传奇',
  kindWeapon: '武器',
  kindArmor: '护甲',
  kindPotion: '药水',
  kindArtifact: '神器',
  kindMisc: '其他',
  statStr: '力量',
  statDex: '敏捷',
  statCon: '体质',
  statInt: '智力',
  statWis: '感知',
  statCha: '魅力',
}

dict.en = { ...en, ...enExtra }
dict.ru = { ...ru, ...ruExtra }
dict.es = { ...es, ...esExtra }
dict.fr = { ...fr, ...frExtra }
dict.de = { ...de, ...deExtra }
dict.pt = { ...pt, ...ptExtra }
dict.it = { ...it, ...itExtra }
dict.zh = { ...zh, ...zhExtra }

interface I18nContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: string, params?: Record<string, string | number>) => string
}

const I18nCtx = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(LS_LANG) as Lang | null
    if (saved && saved in dict) return saved
    const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'en'
    if (nav in dict) return nav as Lang
    return 'en'
  })

  useEffect(() => {
    localStorage.setItem(LS_LANG, lang)
    document.documentElement.lang = lang
  }, [lang])

  const setLang = (l: Lang) => setLangState(l)

  const t = (key: string, params?: Record<string, string | number>): string => {
    let value = dict[lang][key] ?? dict.en[key] ?? key
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        value = value.replaceAll(`{${k}}`, String(v))
      }
    }
    return value
  }

  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nCtx)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
