import { useState } from 'react'
import { useApp } from '../state/AppContext'
import { useI18n, KIND_KEYS, RARITY_KEYS } from '../i18n'
import { RARITY_COLOR } from '../types'
import type { Item } from '../types'
import { RollDiceModal, itemDice } from '../components/RollDiceModal'
import { ItemFormModal } from '../components/ItemFormModal'

interface Props {
  onBack: () => void
}

export default function ItemsScreen({ onBack }: Props) {
  const { items, upsertItem, deleteItem } = useApp()
  const { t } = useI18n()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Item | null>(null)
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
              onEdit={() => setEditing(item)}
              onRoll={() => itemDice(item).length && setRollItem(item)}
            />
          ))}
        </div>
      )}

      {creating && (
        <ItemFormModal
          submitLabel={t('create')}
          onClose={() => setCreating(false)}
          onSave={(i) => upsertItem(i)}
        />
      )}

      {editing && (
        <ItemFormModal
          initial={editing}
          submitLabel={t('saveChanges')}
          onClose={() => setEditing(null)}
          onSave={(i) => upsertItem(i)}
        />
      )}

      {rollItem && <RollDiceModal item={rollItem} onClose={() => setRollItem(null)} />}
    </>
  )
}

function ItemCard({
  item,
  onDelete,
  onEdit,
  onRoll,
}: {
  item: Item
  onDelete: () => void
  onEdit: () => void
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
      <div className="row" style={{ gap: 8 }}>
        <button className="btn small" onClick={onEdit}>
          {t('edit')}
        </button>
        <button className="btn small danger" onClick={onDelete}>
          {t('delete')}
        </button>
      </div>
    </div>
  )
}
