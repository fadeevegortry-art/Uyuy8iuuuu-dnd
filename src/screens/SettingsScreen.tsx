import { useEffect, useState } from 'react'
import { useApp } from '../state/AppContext'
import { getSavedConfig, saveConfig, clearClient } from '../lib/supabase'

interface Props {
  onBack: () => void
}

export default function SettingsScreen({ onBack }: Props) {
  const { userEmail, signIn, signUp, signOut, refreshCloud, syncing } = useApp()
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
      setError('Заполни URL проекта и анонимный ключ.')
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
        <h1>НАСТРОЙКИ</h1>
        <button className="btn" onClick={onBack}>
          ← Меню
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 className="section-title">Синхронизация (Supabase)</h3>
        <p className="inv-hint">
          Создай бесплатный проект на supabase.com, выполни SQL из файла supabase/schema.sql, затем
          вставь URL и anon-ключ из настроек проекта (Settings → API).
        </p>
        <div className="field">
          <label>URL проекта</label>
          <input
            className="input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xxxx.supabase.co"
          />
        </div>
        <div className="field">
          <label>Anon / publishable key</label>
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
              Сохранить
            </button>
            {userEmail && (
              <button className="btn" onClick={() => void refreshCloud()} disabled={syncing}>
                {syncing ? 'Синхронизация…' : 'Синхронизировать сейчас'}
              </button>
            )}
          </div>
          {saved && <span className="tag">Сохранено</span>}
        </div>
      </div>

      <div className="panel">
        <h3 className="section-title">Аккаунт</h3>
        {userEmail ? (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span>Вы вошли как {userEmail}</span>
            <button className="btn danger" onClick={() => void signOut()}>
              Выйти из аккаунта
            </button>
          </div>
        ) : (
          <>
            <div className="field">
              <label>Email</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.com" />
            </div>
            <div className="field">
              <label>Пароль</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 6 символов"
              />
            </div>
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
              <button className="btn primary" onClick={() => void auth()}>
                {isRegister ? 'Зарегистрироваться' : 'Войти'}
              </button>
              <button className="btn" onClick={() => setIsRegister((v) => !v)}>
                {isRegister ? 'У меня уже есть аккаунт' : 'Создать новый аккаунт'}
              </button>
            </div>
          </>
        )}
        {error && <p className="error-text">{error}</p>}
      </div>
    </>
  )
}
