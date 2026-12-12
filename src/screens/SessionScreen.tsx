import { useState } from 'react'
import { useApp, generateSessionCode } from '../state/AppContext'
import { useI18n, STAT_KEYS } from '../i18n'
import { statMod, modStr } from '../types'
import type { Character, Stats } from '../types'
import { supabase } from '../lib/supabase'

interface Props {
  onBack: () => void
  onEdit: (id: string) => void
  active: string | null
}

export default function SessionScreen({ onBack, onEdit, active }: Props) {
  const { session, joinSession, leaveSession, characters, patchCharacter, cloudEnabled, userEmail } =
    useApp()
  const { t } = useI18n()
  const [joinCode, setJoinCode] = useState('')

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
      alert(t('codeLenAlert'))
      return
    }
    const sb = supabase()
    if (sb) {
      const { data } = await sb.from('sessions').select('code').eq('code', code).maybeSingle()
      if (!data) {
        alert(t('sessionNotFound'))
        return
      }
    }
    joinSession(code, false)
  }

  const exportCharacter = (c: Character) => {
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify(c))))
    navigator.clipboard
      .writeText(payload)
      .then(() => alert(t('transferCopied', { name: c.name })))
      .catch(() => {})
  }

  const importCharacter = () => {
    const code = prompt(t('importPrompt'))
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
      alert(t('transferred', { name: parsed.name }))
    } catch {
      alert(t('invalidCode'))
    }
  }

  const sessionCharacters = characters.filter((c) => c.sessionCode === active)

  return (
    <>
      <div className="top-bar">
        <h1>{t('sessionTitle')}</h1>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn" onClick={onBack}>
            {t('backToMenu')}
          </button>
          {!session && (
            <button className="btn primary" onClick={createSession}>
              {t('createSession')}
            </button>
          )}
          {session && (
            <button className="btn danger" onClick={leaveSession}>
              {t('leaveSession')}
            </button>
          )}
        </div>
      </div>

      {!cloudEnabled && <div className="panel notice">{t('cloudNotice')}</div>}

      {!session ? (
        <div className="panel">
          <h3 className="section-title">{t('joinTitle')}</h3>
          <p className="inv-hint">{t('joinHint')}</p>
          <div className="row">
            <div className="field">
              <label>{t('codeLabel')}</label>
              <input
                className="input"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder={t('codePlaceholder')}
                maxLength={6}
              />
            </div>
            <button className="btn" style={{ alignSelf: 'flex-end', marginBottom: 14 }} onClick={join}>
              {t('joinBtn')}
            </button>
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="session-code-block">
            <span className="session-code-label">{t('codeLabel')}</span>
            <span className="session-code">{session.code}</span>
            <button
              className="btn small"
              onClick={() => {
                navigator.clipboard?.writeText(session.code)
                alert(t('codeCopied'))
              }}
            >
              {t('copyCode')}
            </button>
          </div>
          {userEmail && <p className="inv-hint">{t('cloudActive', { email: userEmail })}</p>}

          <h3 className="section-title">{t('heroesCount', { count: sessionCharacters.length })}</h3>
          {sessionCharacters.length === 0 ? (
            <p className="empty">{t('heroesEmpty')}</p>
          ) : (
            <ul className="inv-list">
              {sessionCharacters.map((c) => (
                <li key={c.id} className="inv-item">
                  <div className="inv-item-body">
                    <strong>{c.name || t('unnamed')}</strong>
                    <span className="inv-item-meta">
                      {c.race} · {c.klass} · {t('levelShort', { level: c.level })} ·{' '}
                      {(Object.keys(c.stats) as (keyof Stats)[])
                        .map((k, idx) => `${t(STAT_KEYS[idx])} ${modStr(statMod(c.stats[k]))}`)
                        .join(' ')}
                    </span>
                  </div>
                  <div className="inv-qty">
                    <button className="btn small" onClick={() => onEdit(c.id)}>
                      {t('edit')}
                    </button>
                    <button className="btn small" onClick={() => exportCharacter(c)}>
                      {t('transfer')}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="panel" style={{ marginTop: 16 }}>
        <h3 className="section-title">{t('transferTitle')}</h3>
        <p className="inv-hint">{t('transferHint')}</p>
        <button className="btn" onClick={importCharacter}>
          {t('importBtn')}
        </button>
      </div>
    </>
  )
}
