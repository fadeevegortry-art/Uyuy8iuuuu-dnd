import { useApp } from '../state/AppContext'
import { makeCharacter } from '../types'
import { STAT_LABEL, statMod, modStr } from '../types'
import type { Character } from '../types'

interface Props {
  onBack: () => void
  onEdit: (id: string | null) => void
}

export default function CharactersScreen({ onBack, onEdit }: Props) {
  const { characters, upsertCharacter, deleteCharacter } = useApp()

  const create = () => {
    const c = makeCharacter()
    c.name = 'Новый герой'
    upsertCharacter(c)
    onEdit(c.id)
  }

  const remove = (c: Character) => {
    if (confirm(`Удалить «${c.name}» навсегда?`)) deleteCharacter(c.id)
  }

  return (
    <>
      <div className="top-bar">
        <h1>ПЕРСОНАЖИ</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            ← Меню
          </button>
          <button className="btn primary" onClick={create}>
            + Создать героя
          </button>
        </div>
      </div>

      {characters.length === 0 ? (
        <div className="panel empty">
          Логово пусто. Создай первого героя — портрет, статы и инвентарь ждут.
        </div>
      ) : (
        <div className="grid-cards">
          {characters.map((c) => (
            <CharacterCard key={c.id} c={c} onEdit={() => onEdit(c.id)} onDelete={() => remove(c)} />
          ))}
        </div>
      )}
    </>
  )
}

function CharacterCard({
  c,
  onEdit,
  onDelete,
}: {
  c: Character
  onEdit: () => void
  onDelete: () => void
}) {
  const statEntries = Object.entries(c.stats) as [keyof typeof c.stats, number][]
  return (
    <div className="char-card" onClick={onEdit}>
      <div className="char-portrait">
        {c.portrait ? (
          <img src={c.portrait} alt={c.name} />
        ) : (
          <div className="char-portrait-placeholder">🛡</div>
        )}
        <span className="char-level">{c.level}</span>
      </div>
      <div className="char-info">
        <h3 className="char-name">{c.name || 'Безымянный'}</h3>
        <p className="char-class">
          {c.race} · {c.klass}
        </p>
        <div className="char-hp">
          <div className="hp-bar">
            <div
              className="hp-fill"
              style={{ width: `${Math.max(0, Math.min(100, (c.hp.current / Math.max(1, c.hp.max)) * 100))}%` }}
            />
          </div>
          <span className="hp-text">
            {c.hp.current}/{c.hp.max} HP
          </span>
        </div>
        <div className="char-stats-row">
          {statEntries.map(([key, val]) => (
            <div key={key} className="stat-chip" title={key}>
              <span className="stat-abbr">{STAT_LABEL[key]}</span>
              <span className="stat-mod">{modStr(statMod(val))}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="char-actions">
        <button
          className="btn small"
          onClick={(e) => {
            e.stopPropagation()
            onEdit()
          }}
        >
          Открыть
        </button>
        <button
          className="btn small danger"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
        >
          Удалить
        </button>
      </div>
    </div>
  )
}
