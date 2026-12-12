import { useMemo, useState } from 'react'
import { useApp } from '../state/AppContext'
import { KIND_LABEL, RARITY_LABEL, RARITY_COLOR, newId } from '../types'
import type { Item, ItemKind, Rarity } from '../types'

interface Props {
  onBack: () => void
}

export default function ItemsScreen({ onBack }: Props) {
  const { items, upsertItem, deleteItem } = useApp()
  const [creating, setCreating] = useState(false)

  return (
    <>
      <div className="top-bar">
        <h1>ПРЕДМЕТЫ</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            ← Меню
          </button>
          <button className="btn primary" onClick={() => setCreating(true)}>
            + Создать артефакт
          </button>
        </div>
      </div>

      <p className="screen-hint">
        Здесь хранится библиотека артефактов. Создавай собственные — они появятся в инвентаре любого героя.
      </p>

      {items.length === 0 ? (
        <div className="panel empty">Сокровищница пуста. Создай первый артефакт!</div>
      ) : (
        <div className="grid-cards">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} onDelete={() => deleteItem(item.id)} />
          ))}
        </div>
      )}

      {creating && (
        <CreateItemModal
          onClose={() => setCreating(false)}
          onCreate={(i) => upsertItem(i)}
        />
      )}
    </>
  )
}

function ItemCard({ item, onDelete }: { item: Item; onDelete: () => void }) {
  return (
    <div className="panel item-card">
      <div className="item-card-head">
        <span className="inv-dot" style={{ background: RARITY_COLOR[item.rarity] }} />
        <h3 style={{ margin: 0, color: RARITY_COLOR[item.rarity] }}>{item.name}</h3>
      </div>
      <p className="item-card-meta">
        {KIND_LABEL[item.kind]} · {RARITY_LABEL[item.rarity]} · {item.weight} фнт.
      </p>
      {item.properties.length > 0 && <p className="item-card-props">{item.properties.join(' · ')}</p>}
      {item.description && <p className="item-card-desc">{item.description}</p>}
      <button className="btn small danger" onClick={onDelete}>
        Удалить
      </button>
    </div>
  )
}

function CreateItemModal({ onClose, onCreate }: { onClose: () => void; onCreate: (i: Item) => void }) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<ItemKind>('artifact')
  const [rarity, setRarity] = useState<Rarity>('rare')
  const [weight, setWeight] = useState(1)
  const [description, setDescription] = useState('')
  const [properties, setProperties] = useState('')

  const submit = () => {
    if (!name.trim()) {
      alert('Дай артефакту имя.')
      return
    }
    const item: Item = {
      id: newId(),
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
    onClose()
  }

  return (
    <div className="backdrop-modal" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Новый артефакт</h3>
        <div className="field">
          <label>Название</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Плащ теней" />
        </div>
        <div className="row">
          <div className="field">
            <label>Тип</label>
            <select className="select" value={kind} onChange={(e) => setKind(e.target.value as ItemKind)}>
              {Object.entries(KIND_LABEL).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Редкость</label>
            <select className="select" value={rarity} onChange={(e) => setRarity(e.target.value as Rarity)}>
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
            placeholder="Магический, Лёгкий"
          />
        </div>
        <div className="field">
          <label>Описание</label>
          <textarea
            className="input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onClose}>
            Отмена
          </button>
          <button className="btn primary" onClick={submit}>
            Создать
          </button>
        </div>
      </div>
    </div>
  )
}
