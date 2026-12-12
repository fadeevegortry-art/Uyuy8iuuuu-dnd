import { useState } from 'react'
import { useI18n, KIND_KEYS, RARITY_KEYS } from '../i18n'
import { RARITY_COLOR, newId } from '../types'
import type { Item, ItemKind, Rarity } from '../types'
import { ALLOWED_DICE, parseDice } from './RollDiceModal'

interface Props {
  initial?: Item | null
  submitLabel: string
  onClose: () => void
  onSave: (item: Item) => void
  afterCreate?: (item: Item) => void
}

const KINDS: ItemKind[] = ['weapon', 'armor', 'potion', 'artifact', 'misc']
const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'very-rare', 'legendary']

export function ItemFormModal({ initial, submitLabel, onClose, onSave, afterCreate }: Props) {
  const { t } = useI18n()
  const [name, setName] = useState(initial?.name ?? '')
  const [kind, setKind] = useState<ItemKind>(initial?.kind ?? 'artifact')
  const [rarity, setRarity] = useState<Rarity>(initial?.rarity ?? 'rare')
  const [weight, setWeight] = useState(initial?.weight ?? 1)
  const [description, setDescription] = useState(initial?.description ?? '')
  const [properties, setProperties] = useState((initial?.properties ?? []).join(', '))
  const [color, setColor] = useState<string | null>(initial?.color ?? null)

  const parsedDamage = initial?.damage ? parseDice(initial.damage)[0] : undefined
  const [damageCount, setDamageCount] = useState(parsedDamage ? parsedDamage.n : 0)
  const [dieSides, setDieSides] = useState(parsedDamage ? parsedDamage.s : 6)

  const submit = () => {
    if (!name.trim()) {
      alert(t('nameRequired'))
      return
    }
    const item: Item = {
      id: initial?.id ?? newId(),
      name: name.trim(),
      kind,
      rarity,
      weight,
      damage: damageCount > 0 ? `${damageCount}D${dieSides}` : undefined,
      color: color ?? undefined,
      description: description.trim(),
      properties: properties
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      createdAt: initial?.createdAt ?? Date.now(),
    }
    onSave(item)
    afterCreate?.(item)
    onClose()
  }

  return (
    <div className="backdrop-modal" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{initial ? t('editArtifact') : t('newArtifact')}</h3>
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
              {KINDS.map((k, idx) => (
                <option key={k} value={k}>
                  {t(KIND_KEYS[idx])}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t('rarity')}</label>
            <select className="select" value={rarity} onChange={(e) => setRarity(e.target.value as Rarity)}>
              {RARITIES.map((r, idx) => (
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
            <label>{t('damageCount')}</label>
            <input
              className="input"
              type="number"
              min={0}
              max={100}
              value={damageCount}
              onChange={(e) => setDamageCount(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            />
          </div>
          <div className="field">
            <label>{t('dieType')}</label>
            <select
              className="select"
              value={dieSides}
              disabled={damageCount === 0}
              onChange={(e) => setDieSides(Number(e.target.value))}
            >
              {ALLOWED_DICE.map((d) => (
                <option key={d} value={d}>
                  D{d}
                </option>
              ))}
            </select>
            {damageCount === 0 && <span className="inv-hint">{t('noDamage')}</span>}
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
        {damageCount > 0 && (
          <p className="damage-preview">
            ⚔ {damageCount}D{dieSides}
          </p>
        )}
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
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
