import { useState } from 'react'
import { useI18n, KIND_KEYS, RARITY_KEYS } from '../i18n'
import { RARITY_COLOR, newId } from '../types'
import type { Item, ItemKind, Rarity } from '../types'
import { ALLOWED_DICE, isValidExpression } from '../lib/diceEngine'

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

  const [damage, setDamage] = useState(initial?.damage ?? '')

  const submit = () => {
    if (!name.trim()) {
      alert(t('nameRequired'))
      return
    }
    if (damage.trim() && !isValidExpression(damage.trim())) {
      alert(t('invalidDamage'))
      return
    }
    const item: Item = {
      id: initial?.id ?? newId(),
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
            <label>{t('damage')}</label>
            <input
              className="input"
              value={damage}
              onChange={(e) => setDamage(e.target.value.toUpperCase())}
              placeholder={t('damageExprPlaceholder')}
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
          <label>{t('quickAdd')}</label>
          <div className="quick-add-row">
            {[...ALLOWED_DICE.map((d) => `D${d}`), '+', '-', '*', '/', '(', ')'].map((chip) => (
              <button
                key={chip}
                type="button"
                className="btn small quick-chip"
                onClick={() => setDamage((prev) => (prev + chip).replace(/\s+/g, ''))}
              >
                {chip}
              </button>
            ))}
            <button type="button" className="btn small danger quick-chip" onClick={() => setDamage('')}>
              ⌫
            </button>
          </div>
        </div>
        {damage.trim() && (
          <p className="damage-preview">
            ⚔ {damage.trim()}
            {isValidExpression(damage.trim()) ? ' ✓' : ' ✗'}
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
