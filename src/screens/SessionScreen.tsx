import { useState } from 'react'
import { useApp, generateSessionCode } from '../state/AppContext'
import { STAT_LABEL, statMod, modStr } from '../types'
import type { Character } from '../types'
import { supabase } from '../lib/supabase'

interface Props {
  onBack: () => void
  onEdit: (id: string) => void
  active: string | null
}

export default function SessionScreen({ onBack, onEdit, active }: Props) {
  const { session, joinSession, leaveSession, characters, patchCharacter, cloudEnabled, userEmail } =
    useApp()
  const [joinCode, setJoinCode] = useState('')
  const [exportOpen, setExportOpen] = useState(false)

  const createSession = async () => {
    const code = generateSessionCode()
    const sb = supabase()
    if (sb) {
      await sb.from('sessions').insert({ code })
    }
    joinSession(code, true)
  }

  const join = async () => {
    const code = joinCode.trim().toUpperCase()
    if (code.length !== 6) {
      alert('Код сессии состоит из 6 символов.')
      return
    }
    const sb = supabase()
    if (sb) {
      const { data } = await sb.from('sessions').select('code').eq('code', code).maybeSingle()
      if (!data) {
        alert('Сессия с таким кодом не найдена. Проверь код или создай новую.')
        return
      }
    }
    joinSession(code, false)
  }

  const exportCharacter = (c: Character) => {
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify(c))))
    navigator.clipboard
      .writeText(payload)
      .then(() => alert(`Код персонажа «${c.name}» скопирован в буфер обмена. Передай его на другое устройство.`))
      .catch(() => setExportOpen(true))
    if (!navigator.clipboard) setExportOpen(true)
  }

  const importCharacter = () => {
    const code = prompt('Вставь код персонажа (из буфера обмена):')
    if (!code) return
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as Character
      if (!parsed.id || !parsed.name) throw new Error('bad')
      parsed.updatedAt = Date.now()
      const sb = supabase()
      if (sb) {
        sb.auth.getUser().then(({ data }) => {
          void sb.from('characters').upsert({
            id: parsed.id,
            owner: data.user?.id ?? null,
            session_code: session?.code ?? null,
            data: parsed,
            updated_at: new Date(parsed.updatedAt).toISOString(),
          })
        })
      }
      patchCharacter(parsed.id, parsed)
      alert(`Персонаж «${parsed.name}» перенесён на это устройство!`)
    } catch {
      alert('Неверный код персонажа.')
    }
  }

  const sessionCharacters = characters.filter((c) => c.sessionCode === active)

  return (
    <>
      <div className="top-bar">
        <h1>СОВМЕСТНАЯ СЕССИЯ</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            ← Меню
          </button>
          {!session && (
            <button className="btn primary" onClick={createSession}>
              Создать сессию
            </button>
          )}
          {session && (
            <button className="btn danger" onClick={leaveSession}>
              Покинуть сессию
            </button>
          )}
        </div>
      </div>

      {!cloudEnabled && (
        <div className="panel notice">
          Подключи Supabase в «Настройках», чтобы герои синхронизировались между устройствами в реальном
          времени. Без облака работает перенос через код персонажа.
        </div>
      )}

      {!session ? (
        <div className="panel">
          <h3 className="section-title">Присоединиться к сессии</h3>
          <p className="inv-hint">
            Один игрок создаёт сессию и сообщает код остальным. Все участники редактируют одних и тех же
            персонажей со своих устройств.
          </p>
          <div className="row">
            <div className="field">
              <label>Код сессии</label>
              <input
                className="input"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Например, K7QM2P"
                maxLength={6}
              />
            </div>
            <button className="btn" style={{ alignSelf: 'flex-end', marginBottom: 14 }} onClick={join}>
              Присоединиться
            </button>
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="session-code-block">
            <span className="session-code-label">Код сессии</span>
            <span className="session-code">{session.code}</span>
            <button
              className="btn small"
              onClick={() => {
                navigator.clipboard?.writeText(session.code)
                alert('Код скопирован — отправь его другим игрокам.')
              }}
            >
              Копировать
            </button>
          </div>
          {userEmail && <p className="inv-hint">Облако активно: {userEmail}</p>}

          <h3 className="section-title">Герои сессии ({sessionCharacters.length})</h3>
          {sessionCharacters.length === 0 ? (
            <p className="empty">
              В сессии пока нет героев. Открой «Персонажи» и герои, созданные после входа в сессию,
              попадут сюда автоматически.
            </p>
          ) : (
            <ul className="inv-list">
              {sessionCharacters.map((c) => (
                <li key={c.id} className="inv-item">
                  <div className="inv-item-body">
                    <strong>{c.name || 'Безымянный'}</strong>
                    <span className="inv-item-meta">
                      {c.race} · {c.klass} · ур. {c.level} ·{' '}
                      {Object.entries(c.stats)
                        .map(([k, v]) => `${STAT_LABEL[k as keyof typeof STAT_LABEL]} ${modStr(statMod(v))}`)
                        .join(' ')}
                    </span>
                  </div>
                  <div className="inv-qty">
                    <button className="btn small" onClick={() => onEdit(c.id)}>
                      Редактировать
                    </button>
                    <button className="btn small" onClick={() => exportCharacter(c)}>
                      Передать
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="panel" style={{ marginTop: 16 }}>
        <h3 className="section-title">Перенос персонажа без облака</h3>
        <p className="inv-hint">
          «Передать» копирует код героя в буфер обмена — на другом устройстве вставь его через кнопку
          ниже.
        </p>
        <button className="btn" onClick={importCharacter}>
          Импортировать персонажа по коду
        </button>
      </div>

      {exportOpen && <div />}
    </>
  )
}
