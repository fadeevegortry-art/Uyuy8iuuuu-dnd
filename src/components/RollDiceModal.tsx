import { useState } from 'react'
import { useI18n } from '../i18n'
import type { Item } from '../types'
import { rollExpression, isValidExpression, ALLOWED_DICE, type RollResult } from '../lib/diceEngine'

const SIMPLE_DICE_RE = /(\d{1,3})\s*[dDдД]\s*(\d{1,4})/g

export function itemDice(item: Item): string[] {
  const exprs: string[] = []
  const seen = new Set<string>()
  const push = (e: string) => {
    if (!seen.has(e)) {
      seen.add(e)
      exprs.push(e)
    }
  }
  if (item.damage && isValidExpression(item.damage)) push(item.damage)
  if (item.description) {
    for (const m of item.description.matchAll(SIMPLE_DICE_RE)) {
      const n = Math.max(1, Math.min(100, Number(m[1]) || 1))
      const s = Number(m[2]) || 0
      if (!ALLOWED_DICE.includes(s)) continue
      const expr = `${n}D${s}`
      if (isValidExpression(expr)) push(expr)
    }
  }
  return exprs
}

function DiceCube({ value, rolling, color }: { value: number; rolling: boolean; color?: string }) {
  const border = color ?? 'var(--border-gold)'
  const faceStyle = { borderColor: border, color: color ?? 'var(--gold-bright)' }
  return (
    <div className="die3d-wrap">
      <div className={`die3d ${rolling ? 'rolling' : ''}`}>
        <div className="face front" style={faceStyle}>
          {value}
        </div>
        <div className="face back" style={faceStyle}>
          {value}
        </div>
        <div className="face right" style={faceStyle}>
          ⚀
        </div>
        <div className="face left" style={faceStyle}>
          ⚁
        </div>
        <div className="face top" style={faceStyle}>
          ⚂
        </div>
        <div className="face bottom" style={faceStyle}>
          ⚃
        </div>
      </div>
    </div>
  )
}

export function RollDiceModal({ item, onClose }: { item: Item; onClose: () => void }) {
  const { t } = useI18n()
  const exprs = itemDice(item)
  const [activeExpr, setActiveExpr] = useState<string | null>(null)
  const [result, setResult] = useState<RollResult | null>(null)
  const [rolling, setRolling] = useState(false)

  const roll = (expr: string) => {
    setRolling(true)
    setActiveExpr(expr)
    const spin = setInterval(() => {
      setResult(rollExpression(expr))
    }, 80)
    setTimeout(() => {
      clearInterval(spin)
      setResult(rollExpression(expr))
      setRolling(false)
    }, 600)
  }

  const accent = item.color ?? undefined

  return (
    <div className="backdrop-modal" onClick={onClose}>
      <div className="modal dice-modal" onClick={(ev) => ev.stopPropagation()}>
        <h3>{item.name}</h3>
        <p className="inv-hint">{t('rollHint')}</p>

        {exprs.length === 0 ? (
          <p className="empty" style={{ padding: '12px 0' }}>
            {t('noDiceHint')}
          </p>
        ) : (
          <div className="dice-expr-row">
            {exprs.map((expr) => (
              <button
                key={expr}
                className={`btn dice-expr-btn ${activeExpr === expr ? 'active' : ''}`}
                style={accent ? { borderColor: accent, color: accent } : undefined}
                onClick={() => roll(expr)}
              >
                🎲 {expr}
              </button>
            ))}
          </div>
        )}

        {result && activeExpr && (
          <div className="dice-results">
            <h4>
              {t('diceTitle')} · {activeExpr}
            </h4>
            {result.groups.map((g, gi) => (
              <div key={gi} className="dice-group">
                <span className="dice-group-label">{g.expr}</span>
                <div className="dice-list">
                  {g.values.map((v, i) => (
                    <DiceCube key={i} value={v} rolling={rolling} color={accent} />
                  ))}
                </div>
              </div>
            ))}
            <p className="dice-breakdown">{result.breakdown}</p>
            <p className="dice-total">
              {t('total')}: <strong>{result.total}</strong>
            </p>
          </div>
        )}

        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
          {activeExpr && (
            <button className="btn primary" onClick={() => roll(activeExpr)} disabled={rolling}>
              {t('rollBtn')}
            </button>
          )}
          <button className="btn" onClick={onClose}>
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  )
}
