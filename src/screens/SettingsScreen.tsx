import { useEffect, useState } from 'react'
import { useApp } from '../state/AppContext'
import { useI18n, LANGS } from '../i18n'
import { getSavedConfig, saveConfig, clearClient } from '../lib/supabase'
import type { Lang } from '../i18n'

interface Props {
  onBack: () => void
}

export default function SettingsScreen({ onBack }: Props) {
  const { userEmail, signIn, signUp, signOut, refreshCloud, syncing } = useApp()
  const { t, lang, setLang } = useI18n()
  const [url, setUrl] = useState('')
  const [anonKey, setAnonKey] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const config = getSavedConfig()
    if (config) {
      setUrl(config.url)
      setAnonKey(config.anonKey)
    }
  }, [])

  const applyConfig = () => {
    if (!url.trim() || !anonKey.trim()) {
      setError(t('errorFill'))
      return
    }
    saveConfig(url, anonKey)
    clearClient()
    setError(null)
    setSaved(true)
  }

  const auth = async () => {
    setError(null)
    try {
      if (isRegister) await signUp(email.trim(), password)
      else await signIn(email.trim(), password)
      setPassword('')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <>
      <div className="top-bar">
        <h1>{t('settingsTitle')}</h1>
        <button className="btn" onClick={onBack}>
          {t('backToMenu')}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 className="section-title">{t('languageSection')}</h3>
        <select className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          {LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 className="section-title">{t('syncSection')}</h3>
        <p className="inv-hint">{t('syncHint')}</p>
        <div className="field">
          <label>{t('urlLabel')}</label>
          <input
            className="input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xxxx.supabase.co"
          />
        </div>
        <div className="field">
          <label>{t('keyLabel')}</label>
          <input
            className="input"
            type="password"
            value={anonKey}
            onChange={(e) => setAnonKey(e.target.value)}
            placeholder="eyJ..."
          />
        </div>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn primary" onClick={applyConfig}>
              {t('save')}
            </button>
            {userEmail && (
              <button className="btn" onClick={() => void refreshCloud()} disabled={syncing}>
                {syncing ? t('syncing') : t('syncNow')}
              </button>
            )}
          </div>
          {saved && <span className="tag">{t('saved')}</span>}
        </div>
      </div>

      <div className="panel">
        <h3 className="section-title">{t('accountSection')}</h3>
        {userEmail ? (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span>{t('loggedInAs', { email: userEmail })}</span>
            <button className="btn danger" onClick={() => void signOut()}>
              {t('signOut')}
            </button>
          </div>
        ) : (
          <>
            <div className="field">
              <label>{t('email')}</label>
              <input
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@mail.com"
              />
            </div>
            <div className="field">
              <label>{t('password')}</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
              />
            </div>
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
              <button className="btn primary" onClick={() => void auth()}>
                {isRegister ? t('signUp') : t('signIn')}
              </button>
              <button className="btn" onClick={() => setIsRegister((v) => !v)}>
                {isRegister ? t('haveAccount') : t('newAccount')}
              </button>
            </div>
          </>
        )}
        {error && <p className="error-text">{error}</p>}
      </div>
    </>
  )
}
