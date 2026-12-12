import { useState } from 'react'
import { useI18n } from '../i18n'
import type { Item } from '../types'

export interface DiceExpr {
  expr: string
  n: number
  s: number
}

export const ALLOWED_DICE = [2, 4, 6, 8, 10, 12, 20, 100]

const DICE_RE = /(\d{1,3})\s*[dDдД]\s*(\d{1,4})/g

export function parseDice(text: string): DiceExpr[] {
  const found: DiceExpr[] = []
  const seen = new Set<string>()
  for (const match of text.matchAll(DICE_RE)) {
    const n = Math.max(1, Math.min(100, Number(match[1]) || 1))
    const s = Number(match[2]) || 0
    if (!ALLOWED_DICE.includes(s)) continue
    const expr = `${n}D${s}`
    if (!seen.has(expr)) {
      seen.add(expr)
      found.push({ expr, n, s })
    }
  }
  return found
}

export function itemDice(item: Item): DiceExpr[] {
  const exprs: DiceExpr[] = []
  const seen = new Set<string>()
  const push = (e: DiceExpr) => {
    if (!seen.has(e.expr)) {
      seen.add(e.expr)
      exprs.push(e)
    }
  }
  if (item.damage) for (const e of parseDice(item.damage)) push(e)
  if (item.description) for (const e of parseDice(item.description)) push(e)
  return exprs
}

function rollOnce(sides: number): number {
  return Math.floor(Math.random() * sides) + 1
}

function DiceCube({
  value,
  rolling,
  color,
}: {
  value: number
  rolling: boolean
  color?: string
}) {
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
  const [activeExpr, setActiveExpr] = useState<DiceExpr | null>(null)
  const [results, setResults] = useState<number[]>([])
  const [rolling, setRolling] = useState(false)

  const roll = (e: DiceExpr) => {
    setRolling(true)
    setActiveExpr(e)
    const interval = setInterval(() => {
      setResults(Array.from({ length: e.n }, () => rollOnce(e.s)))
    }, 80)
    setTimeout(() => {
      clearInterval(interval)
      setResults(Array.from({ length: e.n }, () => rollOnce(e.s)))
      setRolling(false)
    }, 600)
  }

  const total = results.reduce((a, b) => a + b, 0)
  const accent = item.color ?? undefined

  return (
    <div className="backdrop-modal" onClick={onClose}>
      <div className="modal dice-modal" onClick={(ev) => ev.stopPropagation()}>
        <h3>{item.name}</h3>
        <p className="inv-hint">{t('rollHint')}</p>

        {exprs.length === 0 ? (
          <p className="empty" style={{ padding: '12px 0' }}>{t('noDiceHint')}</p>
        ) : (
          <div className="dice-expr-row">
            {exprs.map((e) => (
            <button
              key={e.expr}
              className={`btn dice-expr-btn ${activeExpr?.expr === e.expr ? 'active' : ''}`}
              style={accent ? { borderColor: accent, color: accent } : undefined}
              onClick={() => roll(e)}
            >
              🎲 {e.expr}
            </button>
          ))}
            {item.damage && activeExpr?.expr === parseDice(item.damage)[0]?.expr && (
              <span className="dice-damage-tag">
                {t('damage')}: {item.damage}
              </span>
            )}
          </div>
        )}

        {activeExpr && (
          <div className="dice-results">
            <h4>
              {t('diceTitle')} · {activeExpr.expr}
            </h4>
            <div className="dice-list">
              {results.map((r, i) => (
                <DiceCube key={i} value={r} rolling={rolling} color={accent} />
              ))}
            </div>
            <p className="dice-total">
              {t('total')}: <strong>{total}</strong>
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
