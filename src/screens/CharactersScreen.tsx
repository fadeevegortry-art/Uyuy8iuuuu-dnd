import { useApp } from '../state/AppContext'
import { makeCharacter } from '../types'
import { useI18n, STAT_KEYS } from '../i18n'
import { statMod, modStr } from '../types'
import type { Character, Stats } from '../types'

interface Props {
  onBack: () => void
  onEdit: (id: string | null) => void
}

export default function CharactersScreen({ onBack, onEdit }: Props) {
  const { characters, upsertCharacter, deleteCharacter } = useApp()
  const { t } = useI18n()

  const create = () => {
    const c = makeCharacter()
    c.name = t('newHero')
    upsertCharacter(c)
    onEdit(c.id)
  }

  const remove = (c: Character) => {
    if (confirm(t('deleteConfirm', { name: c.name }))) deleteCharacter(c.id)
  }

  return (
    <>
      <div className="top-bar">
        <h1>{t('charsTitle')}</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            {t('backToMenu')}
          </button>
          <button className="btn primary" onClick={create}>
            {t('createHero')}
          </button>
        </div>
      </div>

      {characters.length === 0 ? (
        <div className="panel empty">{t('charsEmpty')}</div>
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
  const { t } = useI18n()
  const statEntries = Object.entries(c.stats) as [keyof Stats, number][]
  return (
    <div className="char-card" onClick={onEdit}>
      <div className="char-portrait">
        {c.portrait ? (
          <img src={c.portrait} alt={c.name} />
        ) : (
          <div className="char-portrait-placeholder">🛡</div>
        )}
        <span className="char-level">{t('levelShort', { level: c.level })}</span>
      </div>
      <div className="char-info">
        <h3 className="char-name">{c.name || t('unnamed')}</h3>
        <p className="char-class">
          {c.race} · {c.klass}
        </p>
        <div className="char-hp">
          <div className="hp-bar">
            <div
              className="hp-fill"
              style={{
                width: `${Math.max(0, Math.min(100, (c.hp.current / Math.max(1, c.hp.max)) * 100))}%`,
              }}
            />
          </div>
          <span className="hp-text">
            {c.hp.current}/{c.hp.max} HP
          </span>
        </div>
        <div className="char-stats-row">
          {statEntries.map(([key], idx) => (
            <div key={key} className="stat-chip" title={key}>
              <span className="stat-abbr">{t(STAT_KEYS[idx])}</span>
              <span className="stat-mod">{modStr(statMod(c.stats[key]))}</span>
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
          {t('open')}
        </button>
        <button
          className="btn small danger"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
        >
          {t('delete')}
        </button>
      </div>
    </div>
  )
}
