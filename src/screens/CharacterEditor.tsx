import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../state/AppContext'
import { STAT_LABEL, statMod, modStr, KIND_LABEL, RARITY_LABEL, RARITY_COLOR } from '../types'
import type { Character } from '../types'

interface Props {
  characterId: string | null
  onBack: () => void
}

const MAX_PORTRAITS_BYTES = 2 * 1024 * 1024

export default function CharacterEditor({ characterId, onBack }: Props) {
  const { characters, items, patchCharacter, upsertCharacter } = useApp()
  const character = useMemo(
    () => characters.find((c) => c.id === characterId) ?? null,
    [characters, characterId],
  )
  const [tab, setTab] = useState<'sheet' | 'inventory'>('sheet')
  const fileRef = useRef<HTMLInputElement>(null)

  if (!character) {
    return (
      <div className="panel empty">
        Герой не найден.
        <button className="btn" style={{ marginTop: 16 }} onClick={onBack}>
          ← Назад
        </button>
      </div>
    )
  }

  const setPortrait = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/png')) {
      alert('Портрет принимается в формате PNG.')
      return
    }
    if (file.size > MAX_PORTRAITS_BYTES) {
      alert('Файл слишком большой (максимум 2 МБ).')
      return
    }
    const reader = new FileReader()
    reader.onload = () => patchCharacter(character.id, { portrait: String(reader.result) })
    reader.readAsDataURL(file)
  }

  const statEntries = Object.entries(character.stats) as [
    keyof Character['stats'],
    number,
  ][]

  return (
    <>
      <div className="top-bar">
        <h1>{character.name || 'Новый герой'}</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            ← Персонажи
          </button>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${tab === 'sheet' ? 'active' : ''}`}
          onClick={() => setTab('sheet')}
        >
          Лист героя
        </button>
        <button
          className={`tab ${tab === 'inventory' ? 'active' : ''}`}
          onClick={() => setTab('inventory')}
        >
          Инвентарь
        </button>
      </div>

      {tab === 'sheet' ? (
        <SheetTab
          character={character}
          statEntries={statEntries}
          onPatch={(patch) => patchCharacter(character.id, patch)}
          onPortrait={() => fileRef.current?.click()}
          fileRef={fileRef}
          onPortraitFile={setPortrait}
        />
      ) : (
        <InventoryTab character={character} items={items} onPatch={(patch) => patchCharacter(character.id, patch)} />
      )}
    </>
  )
}

function SheetTab({
  character,
  statEntries,
  onPatch,
  onPortrait,
  fileRef,
  onPortraitFile,
}: {
  character: Character
  statEntries: [keyof Character['stats'], number][]
  onPatch: (patch: Partial<Character>) => void
  onPortrait: () => void
  fileRef: React.RefObject<HTMLInputElement>
  onPortraitFile: (f: File | null) => void
}) {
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
            <div className="portrait-empty">Нажми, чтобы вставить PNG-портрет</div>
          )}
        </div>
        <div className="level-badge">УР. {character.level}</div>
      </div>

      <div className="panel sheet-panel">
        <div className="row">
          <div className="field">
            <label>Имя</label>
            <input
              className="input"
              value={character.name}
              onChange={(e) => onPatch({ name: e.target.value })}
              placeholder="Имя героя"
            />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label>Раса</label>
            <input
              className="input"
              value={character.race}
              onChange={(e) => onPatch({ race: e.target.value })}
              placeholder="Эльф, полурослик…"
            />
          </div>
          <div className="field">
            <label>Класс</label>
            <input
              className="input"
              value={character.klass}
              onChange={(e) => onPatch({ klass: e.target.value })}
              placeholder="Воин, плут…"
            />
          </div>
          <div className="field" style={{ maxWidth: 110 }}>
            <label>Уровень</label>
            <input
              className="input"
              type="number"
              min={1}
              max={20}
              value={character.level}
              onChange={(e) => onPatch({ level: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })}
            />
          </div>
        </div>

        <div className="row vitals">
          <div className="vital">
            <span className="vital-label">Хиты</span>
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
              onChange={(e) =>
                onPatch({ hp: { ...character.hp, max: Number(e.target.value) || 1 } })
              }
              title="Максимум хитов"
            />
          </div>
          <div className="vital">
            <span className="vital-label">КД</span>
            <input
              className="input"
              type="number"
              value={character.ac}
              onChange={(e) => onPatch({ ac: Number(e.target.value) || 10 })}
            />
          </div>
          <div className="vital">
            <span className="vital-label">Скорость</span>
            <input
              className="input"
              type="number"
              value={character.speed}
              onChange={(e) => onPatch({ speed: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="vital">
            <span className="vital-label">Инициатива</span>
            <input
              className="input"
              type="number"
              value={character.initiative}
              onChange={(e) => onPatch({ initiative: Number(e.target.value) || 0 })}
            />
          </div>
        </div>

        <h3 className="section-title">Характеристики</h3>
        <div className="stats-grid">
          {statEntries.map(([key, val]) => (
            <div key={key} className="stat-box">
              <span className="stat-abbr">{STAT_LABEL[key]}</span>
              <input
                className="input stat-input"
                type="number"
                min={1}
                max={30}
                value={val}
                onChange={(e) =>
                  onPatch({
                    stats: { ...character.stats, [key]: Math.max(1, Math.min(30, Number(e.target.value) || 10)) },
                  })
                }
              />
              <span className="stat-mod">{modStr(statMod(val))}</span>
            </div>
          ))}
        </div>

        <div className="field" style={{ marginTop: 16 }}>
          <label>Предыстория</label>
          <textarea
            className="input"
            rows={4}
            value={character.backstory}
            onChange={(e) => onPatch({ backstory: e.target.value })}
            placeholder="Откуда твой герой и что его ведёт к приключениям…"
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
  items: import('../types').Item[]
  onPatch: (patch: Partial<Character>) => void
}) {
  const { upsertItem } = useApp()
  const [creating, setCreating] = useState(false)

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items])
  const used = character.inventory.reduce((acc, e) => acc + e.qty, 0)
  const limit = character.inventoryLimit

  const changeQty = (itemId: string, delta: number) => {
    const inventory = character.inventory.map((e) =>
      e.itemId === itemId ? { ...e, qty: Math.max(0, e.qty + delta) } : e,
    ).filter((e) => e.qty > 0)
    onPatch({ inventory })
  }

  const addItemToInventory = (itemId: string) => {
    const existing = character.inventory.find((e) => e.itemId === itemId)
    if (existing) {
      changeQty(itemId, 1)
      return
    }
    if (used >= limit) {
      alert('Инвентарь полон — увеличь лимит на карточке инвентаря.')
      return
    }
    onPatch({ inventory: [...character.inventory, { itemId, qty: 1 }] })
  }

  const createArtifact = () => setCreating(true)
  const closeCreating = () => setCreating(false)

  return (
    <div className="panel">
      <div className="inv-header">
        <div>
          <h3 className="section-title" style={{ margin: 0 }}>
            Сумка героя · {used}/{limit}
          </h3>
          <p className="inv-hint">Лимит можно увеличить ниже</p>
        </div>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={() => onPatch({ inventoryLimit: limit + 10 })}>
            +10 слотов
          </button>
          <button className="btn primary" onClick={createArtifact}>
            + Создать артефакт
          </button>
        </div>
      </div>

      <div className="inv-bar">
        <div className="hp-bar inv-bar-track">
          <div className="inv-fill" style={{ width: `${Math.min(100, (used / Math.max(1, limit)) * 100)}%` }} />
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
          <option value="">Добавить предмет в сумку…</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} ({KIND_LABEL[i.kind]})
            </option>
          ))}
        </select>
      </div>

      {character.inventory.length === 0 ? (
        <p className="empty">Сумка пуста. Создай артефакт или добавь существующий предмет.</p>
      ) : (
        <ul className="inv-list">
          {character.inventory.map((entry) => {
            const item = byId.get(entry.itemId)
            if (!item) return null
            return (
              <li key={entry.itemId} className="inv-item">
                <span className="inv-dot" style={{ background: RARITY_COLOR[item.rarity] }} />
                <div className="inv-item-body">
                  <strong style={{ color: RARITY_COLOR[item.rarity] }}>{item.name}</strong>
                  <span className="inv-item-meta">
                    {KIND_LABEL[item.kind]} · {RARITY_LABEL[item.rarity]}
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

      {creating && <CreateItemModal onClose={closeCreating} onCreate={upsertItem} addToInventory={addItemToInventory} />}
    </div>
  )
}

function CreateItemModal({
  onClose,
  onCreate,
  addToInventory,
}: {
  onClose: () => void
  onCreate: (i: import('../types').Item) => void
  addToInventory: (itemId: string) => void
}) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<import('../types').ItemKind>('artifact')
  const [rarity, setRarity] = useState<import('../types').Rarity>('rare')
  const [weight, setWeight] = useState(1)
  const [description, setDescription] = useState('')
  const [properties, setProperties] = useState('')

  const submit = () => {
    if (!name.trim()) {
      alert('Дай артефакту имя.')
      return
    }
    const item: import('../types').Item = {
      id: crypto.randomUUID(),
      name: name.trim(),
      kind,
      rarity,
      weight,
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
        <h3>Новый артефакт</h3>
        <div className="field">
          <label>Название</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Клинок зари" />
        </div>
        <div className="row">
          <div className="field">
            <label>Тип</label>
            <select className="select" value={kind} onChange={(e) => setKind(e.target.value as import('../types').ItemKind)}>
              {Object.entries(KIND_LABEL).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Редкость</label>
            <select className="select" value={rarity} onChange={(e) => setRarity(e.target.value as import('../types').Rarity)}>
              {Object.entries(RARITY_LABEL).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Вес (фнт.)</label>
            <input className="input" type="number" min={0} value={weight} onChange={(e) => setWeight(Number(e.target.value) || 0)} />
          </div>
        </div>
        <div className="field">
          <label>Свойства (через запятую)</label>
          <input
            className="input"
            value={properties}
            onChange={(e) => setProperties(e.target.value)}
            placeholder="Магический, Требует настройки, Лёгкий"
          />
        </div>
        <div className="field">
          <label>Описание</label>
          <textarea
            className="input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Что делает этот артефакт…"
          />
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onClose}>
            Отмена
          </button>
          <button className="btn primary" onClick={submit}>
            Создать и положить в сумку
          </button>
        </div>
      </div>
    </div>
  )
}
