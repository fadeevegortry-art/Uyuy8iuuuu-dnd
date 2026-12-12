import { useState } from 'react'
import { useApp } from '../state/AppContext'
import { useI18n, KIND_KEYS, RARITY_KEYS } from '../i18n'
import { RARITY_COLOR, newId } from '../types'
import type { Item, ItemKind, Rarity } from '../types'
import { RollDiceModal, itemDice } from '../components/RollDiceModal'

interface Props {
  onBack: () => void
}

export default function ItemsScreen({ onBack }: Props) {
  const { items, upsertItem, deleteItem } = useApp()
  const { t } = useI18n()
  const [creating, setCreating] = useState(false)
  const [rollItem, setRollItem] = useState<Item | null>(null)

  return (
    <>
      <div className="top-bar">
        <h1>{t('itemsTitle')}</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            {t('backToMenu')}
          </button>
          <button className="btn primary" onClick={() => setCreating(true)}>
            {t('createArtifact')}
          </button>
        </div>
      </div>

      <p className="screen-hint">{t('itemsHint')}</p>

      {items.length === 0 ? (
        <div className="panel empty">{t('itemsEmpty')}</div>
      ) : (
        <div className="grid-cards">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onDelete={() => deleteItem(item.id)}
              onRoll={() => itemDice(item).length && setRollItem(item)}
            />
          ))}
        </div>
      )}

      {creating && <CreateItemModal onClose={() => setCreating(false)} onCreate={(i) => upsertItem(i)} />}

      {rollItem && <RollDiceModal item={rollItem} onClose={() => setRollItem(null)} />}
    </>
  )
}

function ItemCard({
  item,
  onDelete,
  onRoll,
}: {
  item: Item
  onDelete: () => void
  onRoll: () => void
}) {
  const { t } = useI18n()
  const kindIdx = ['weapon', 'armor', 'potion', 'artifact', 'misc'].indexOf(item.kind)
  const rarityIdx = ['common', 'uncommon', 'rare', 'very-rare', 'legendary'].indexOf(item.rarity)
  const color = item.color ?? RARITY_COLOR[item.rarity]
  return (
    <div className="panel item-card">
      <div className="item-card-head" onClick={onRoll}>
        <span className="inv-dot" style={{ background: color }} />
        <h3 style={{ margin: 0, color: color }}>{item.name}</h3>
        {item.damage && <span className="damage-badge">⚔ {item.damage}</span>}
        {itemDice(item).length > 0 && <span className="roll-hint">🎲</span>}
      </div>
      <p className="item-card-meta">
        {t(KIND_KEYS[kindIdx])} · {t(RARITY_KEYS[rarityIdx])} · {item.weight}
      </p>
      {item.properties.length > 0 && <p className="item-card-props">{item.properties.join(' · ')}</p>}
      {item.description && <p className="item-card-desc">{item.description}</p>}
      <button className="btn small danger" onClick={onDelete}>
        {t('delete')}
      </button>
    </div>
  )
}

function CreateItemModal({ onClose, onCreate }: { onClose: () => void; onCreate: (i: Item) => void }) {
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
      id: newId(),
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
        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onClose}>
            {t('cancel')}
          </button>
          <button className="btn primary" onClick={submit}>
            {t('create')}
          </button>
        </div>
      </div>
    </div>
  )
}
