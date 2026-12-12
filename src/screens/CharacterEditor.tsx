import { useMemo, useRef, useState } from 'react'
import { useApp } from '../state/AppContext'
import { useI18n, STAT_KEYS, RARITY_KEYS, KIND_KEYS } from '../i18n'
import { RollDiceModal, itemDice } from '../components/RollDiceModal'
import { statMod, modStr, RARITY_COLOR } from '../types'
import type { Character, Item, ItemKind, Rarity } from '../types'

interface Props {
  characterId: string | null
  onBack: () => void
}

const MAX_PORTRAITS_BYTES = 2 * 1024 * 1024

export default function CharacterEditor({ characterId, onBack }: Props) {
  const { characters, items, patchCharacter } = useApp()
  const { t } = useI18n()
  const character = useMemo(
    () => characters.find((c) => c.id === characterId) ?? null,
    [characters, characterId],
  )
  const [tab, setTab] = useState<'sheet' | 'inventory'>('sheet')
  const fileRef = useRef<HTMLInputElement>(null)

  if (!character) {
    return (
      <div className="panel empty">
        {t('notFound')}
        <button className="btn" style={{ marginTop: 16 }} onClick={onBack}>
          {t('backToMenu')}
        </button>
      </div>
    )
  }

  const setPortrait = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/png')) {
      alert(t('pngOnly'))
      return
    }
    if (file.size > MAX_PORTRAITS_BYTES) {
      alert(t('portraitTooBig'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => patchCharacter(character.id, { portrait: String(reader.result) })
    reader.readAsDataURL(file)
  }

  return (
    <>
      <div className="top-bar">
        <h1>{character.name || t('newHero')}</h1>
        <button className="btn" onClick={onBack}>
          {t('backToMenu')}
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'sheet' ? 'active' : ''}`} onClick={() => setTab('sheet')}>
          {t('sheetTab')}
        </button>
        <button
          className={`tab ${tab === 'inventory' ? 'active' : ''}`}
          onClick={() => setTab('inventory')}
        >
          {t('inventoryTab')}
        </button>
      </div>

      {tab === 'sheet' ? (
        <SheetTab
          character={character}
          onPatch={(patch) => patchCharacter(character.id, patch)}
          onPortrait={() => fileRef.current?.click()}
          fileRef={fileRef}
          onPortraitFile={setPortrait}
        />
      ) : (
        <InventoryTab
          character={character}
          items={items}
          onPatch={(patch) => patchCharacter(character.id, patch)}
        />
      )}
    </>
  )
}

function SheetTab({
  character,
  onPatch,
  onPortrait,
  fileRef,
  onPortraitFile,
}: {
  character: Character
  onPatch: (patch: Partial<Character>) => void
  onPortrait: () => void
  fileRef: React.RefObject<HTMLInputElement>
  onPortraitFile: (f: File | null) => void
}) {
  const { t } = useI18n()
  const statEntries = Object.entries(character.stats) as [keyof Character['stats'], number][]

  return (
    <div className="sheet-layout">
      <input
        ref={fileRef}
        type="file"
        accept="image/png"
        style={{ display: 'none' }}
        onChange={(e) => {
          onPortraitFile(e.target.files?.[0] ?? null)
          e.target.value = ''
        }}
      />
      <div className="portrait-block">
        <div className="portrait-frame" onClick={onPortrait}>
          {character.portrait ? (
            <img src={character.portrait} alt={character.name} />
          ) : (
            <div className="portrait-empty">{t('portraitPlaceholder')}</div>
          )}
        </div>
        <div className="level-badge">{t('levelShort', { level: character.level })}</div>
      </div>

      <div className="panel sheet-panel">
        <div className="row">
          <div className="field">
            <label>{t('fieldName')}</label>
            <input
              className="input"
              value={character.name}
              onChange={(e) => onPatch({ name: e.target.value })}
              placeholder={t('fieldNamePlaceholder')}
            />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label>{t('fieldRace')}</label>
            <input
              className="input"
              value={character.race}
              onChange={(e) => onPatch({ race: e.target.value })}
              placeholder={t('fieldRacePlaceholder')}
            />
          </div>
          <div className="field">
            <label>{t('fieldClass')}</label>
            <input
              className="input"
              value={character.klass}
              onChange={(e) => onPatch({ klass: e.target.value })}
              placeholder={t('fieldClassPlaceholder')}
            />
          </div>
          <div className="field" style={{ maxWidth: 110 }}>
            <label>{t('fieldLevel')}</label>
            <input
              className="input"
              type="number"
              min={1}
              max={20}
              value={character.level}
              onChange={(e) =>
                onPatch({ level: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })
              }
            />
          </div>
        </div>

        <div className="row vitals">
          <div className="vital">
            <span className="vital-label">{t('hp')}</span>
            <input
              className="input"
              type="number"
              value={character.hp.current}
              onChange={(e) =>
                onPatch({ hp: { ...character.hp, current: Number(e.target.value) || 0 } })
              }
            />
            <span className="vital-max">/ {character.hp.max}</span>
            <input
              className="input"
              type="number"
              style={{ maxWidth: 80 }}
              value={character.hp.max}
              onChange={(e) => onPatch({ hp: { ...character.hp, max: Number(e.target.value) || 1 } })}
            />
          </div>
          <div className="vital">
            <span className="vital-label">{t('ac')}</span>
            <input
              className="input"
              type="number"
              value={character.ac}
              onChange={(e) => onPatch({ ac: Number(e.target.value) || 10 })}
            />
          </div>
          <div className="vital">
            <span className="vital-label">{t('speed')}</span>
            <input
              className="input"
              type="number"
              value={character.speed}
              onChange={(e) => onPatch({ speed: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="vital">
            <span className="vital-label">{t('initiative')}</span>
            <input
              className="input"
              type="number"
              value={character.initiative}
              onChange={(e) => onPatch({ initiative: Number(e.target.value) || 0 })}
            />
          </div>
        </div>

        <h3 className="section-title">{t('attributes')}</h3>
        <div className="stats-grid">
          {statEntries.map(([key, val], idx) => (
            <div key={key} className="stat-box">
              <span className="stat-abbr">{t(STAT_KEYS[idx])}</span>
              <input
                className="input stat-input"
                type="number"
                min={1}
                max={30}
                value={val}
                onChange={(e) =>
                  onPatch({
                    stats: {
                      ...character.stats,
                      [key]: Math.max(1, Math.min(30, Number(e.target.value) || 10)),
                    },
                  })
                }
              />
              <span className="stat-mod">{modStr(statMod(val))}</span>
            </div>
          ))}
        </div>

        <div className="field" style={{ marginTop: 16 }}>
          <label>{t('backstory')}</label>
          <textarea
            className="input"
            rows={4}
            value={character.backstory}
            onChange={(e) => onPatch({ backstory: e.target.value })}
            placeholder={t('backstoryPlaceholder')}
          />
        </div>
      </div>
    </div>
  )
}

function InventoryTab({
  character,
  items,
  onPatch,
}: {
  character: Character
  items: Item[]
  onPatch: (patch: Partial<Character>) => void
}) {
  const { upsertItem } = useApp()
  const { t } = useI18n()
  const [creating, setCreating] = useState(false)
  const [rollItem, setRollItem] = useState<Item | null>(null)

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items])
  const used = character.inventory.reduce((acc, e) => acc + e.qty, 0)
  const limit = character.inventoryLimit

  const changeQty = (itemId: string, delta: number) => {
    const inventory = character.inventory
      .map((e) => (e.itemId === itemId ? { ...e, qty: Math.max(0, e.qty + delta) } : e))
      .filter((e) => e.qty > 0)
    onPatch({ inventory })
  }

  const addItemToInventory = (itemId: string) => {
    const existing = character.inventory.find((e) => e.itemId === itemId)
    if (existing) {
      changeQty(itemId, 1)
      return
    }
    if (used >= limit) {
      alert(t('bagFull'))
      return
    }
    onPatch({ inventory: [...character.inventory, { itemId, qty: 1 }] })
  }

  return (
    <div className="panel">
      <div className="inv-header">
        <div>
          <h3 className="section-title" style={{ margin: 0 }}>
            {t('bag', { used, limit })}
          </h3>
          <p className="inv-hint">{t('limitHint')}</p>
        </div>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={() => onPatch({ inventoryLimit: limit + 10 })}>
            {t('expandLimit')}
          </button>
          <button className="btn primary" onClick={() => setCreating(true)}>
            {t('createArtifact')}
          </button>
        </div>
      </div>

      <div className="inv-bar">
        <div className="hp-bar inv-bar-track">
          <div
            className="inv-fill"
            style={{ width: `${Math.min(100, (used / Math.max(1, limit)) * 100)}%` }}
          />
        </div>
      </div>

      <div className="inv-add-row">
        <select
          className="select"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) addItemToInventory(e.target.value)
            e.target.value = ''
          }}
        >
          <option value="">{t('addItem')}</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} (
              {t(KIND_KEYS[['weapon', 'armor', 'potion', 'artifact', 'misc'].indexOf(i.kind)])}
              )
            </option>
          ))}
        </select>
      </div>

      {character.inventory.length === 0 ? (
        <p className="empty">{t('bagEmpty')}</p>
      ) : (
        <ul className="inv-list">
          {character.inventory.map((entry) => {
            const item = byId.get(entry.itemId)
            if (!item) return null
            const kindIdx = ['weapon', 'armor', 'potion', 'artifact', 'misc'].indexOf(item.kind)
            const rarityIdx = ['common', 'uncommon', 'rare', 'very-rare', 'legendary'].indexOf(item.rarity)
            const color = item.color ?? RARITY_COLOR[item.rarity]
            const dice = itemDice(item)
            return (
              <li key={entry.itemId} className={`inv-item ${dice.length ? 'rollable' : ''}`}>
                <span className="inv-dot" style={{ background: color }} />
                <div className="inv-item-body" onClick={() => dice.length && setRollItem(item)}>
                  <strong style={{ color }}>
                    {item.name}
                    {item.damage && <span className="damage-badge">⚔ {item.damage}</span>}
                    {dice.length > 0 && <span className="roll-hint">🎲</span>}
                  </strong>
                  <span className="inv-item-meta">
                    {t(KIND_KEYS[kindIdx])} · {t(RARITY_KEYS[rarityIdx])}
                    {item.properties.length > 0 ? ` · ${item.properties.join(', ')}` : ''}
                  </span>
                  {item.description && <p className="inv-item-desc">{item.description}</p>}
                </div>
                <div className="inv-qty">
                  <button className="btn small" onClick={() => changeQty(entry.itemId, -1)}>
                    −
                  </button>
                  <span>{entry.qty}</span>
                  <button className="btn small" onClick={() => changeQty(entry.itemId, 1)}>
                    +
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {creating && (
        <CreateItemModal
          onClose={() => setCreating(false)}
          onCreate={upsertItem}
          addToInventory={addItemToInventory}
        />
      )}

      {rollItem && <RollDiceModal item={rollItem} onClose={() => setRollItem(null)} />}
    </div>
  )
}

function CreateItemModal({
  onClose,
  onCreate,
  addToInventory,
}: {
  onClose: () => void
  onCreate: (i: Item) => void
  addToInventory: (itemId: string) => void
}) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [kind, setKind] = useState<ItemKind>('artifact')
  const [rarity, setRarity] = useState<Rarity>('rare')
  const [weight, setWeight] = useState(1)
  const [description, setDescription] = useState('')
  const [properties, setProperties] = useState('')
  const [damage, setDamage] = useState('')
  const [color, setColor] = useState<string | null>(null)

  const kindOptions: ItemKind[] = ['weapon', 'armor', 'potion', 'artifact', 'misc']
  const rarityOptions: Rarity[] = ['common', 'uncommon', 'rare', 'very-rare', 'legendary']

  const submit = () => {
    if (!name.trim()) {
      alert(t('nameRequired'))
      return
    }
    const item: Item = {
      id: crypto.randomUUID(),
      name: name.trim(),
      kind,
      rarity,
      weight,
      damage: damage.trim() || undefined,
      color: color ?? undefined,
      description: description.trim(),
      properties: properties
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      createdAt: Date.now(),
    }
    onCreate(item)
    addToInventory(item.id)
    onClose()
  }

  return (
    <div className="backdrop-modal" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{t('newArtifact')}</h3>
        <div className="field">
          <label>{t('artifactName')}</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('artifactNamePlaceholder')}
          />
        </div>
        <div className="row">
          <div className="field">
            <label>{t('kind')}</label>
            <select className="select" value={kind} onChange={(e) => setKind(e.target.value as ItemKind)}>
              {kindOptions.map((k, idx) => (
                <option key={k} value={k}>
                  {t(KIND_KEYS[idx])}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t('rarity')}</label>
            <select className="select" value={rarity} onChange={(e) => setRarity(e.target.value as Rarity)}>
              {rarityOptions.map((r, idx) => (
                <option key={r} value={r}>
                  {t(RARITY_KEYS[idx])}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t('weight')}</label>
            <input
              className="input"
              type="number"
              min={0}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value) || 0)}
            />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label>{t('damage')}</label>
            <input
              className="input"
              value={damage}
              onChange={(e) => setDamage(e.target.value.toUpperCase())}
              placeholder={t('damageHint')}
            />
          </div>
          <div className="field" style={{ maxWidth: 110 }}>
            <label>{t('colorLabel')}</label>
            <input
              className="color-input"
              type="color"
              value={color ?? RARITY_COLOR[rarity]}
              onChange={(e) => setColor(e.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label>{t('properties')}</label>
          <input
            className="input"
            value={properties}
            onChange={(e) => setProperties(e.target.value)}
            placeholder={t('propertiesPlaceholder')}
          />
        </div>
        <div className="field">
          <label>{t('description')}</label>
          <textarea
            className="input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('descriptionPlaceholder')}
          />
        </div>
        <p className="inv-hint">{t('damageHint')}</p>
        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onClose}>
            {t('cancel')}
          </button>
          <button className="btn primary" onClick={submit}>
            {t('createAndAdd')}
          </button>
        </div>
      </div>
    </div>
  )
}
