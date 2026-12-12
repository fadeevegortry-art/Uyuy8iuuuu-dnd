import { useApp } from '../state/AppContext'
import { useI18n, LANGS } from '../i18n'
import type { Screen } from '../types'

interface Props {
  onNavigate: (s: Screen) => void
}

function MenuButton({
  label,
  hint,
  onClick,
}: {
  label: string
  hint: string
  onClick: () => void
}) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <span className="menu-btn-label">{label}</span>
      <span className="menu-btn-hint">{hint}</span>
    </button>
  )
}

export default function MainMenu({ onNavigate }: Props) {
  const { characters, items, session, userEmail } = useApp()
  const { t, lang, setLang } = useI18n()

  const exit = () => {
    if (confirm(t('exitConfirm'))) {
      window.close()
    }
  }

  return (
    <div className="menu-root">
      <div className="menu-crest">⚔</div>
      <h1 className="menu-title">{t('appName')}</h1>
      <p className="menu-subtitle">{t('tagline')}</p>

      {userEmail && <p className="menu-account">{t('accountLabel', { email: userEmail })}</p>}

      <nav className="menu-nav">
        <MenuButton
          label={t('menuCharacters')}
          hint={t('hintCharacters', { count: characters.length })}
          onClick={() => onNavigate('characters')}
        />
        <MenuButton
          label={t('menuItems')}
          hint={t('hintItems', { count: items.length })}
          onClick={() => onNavigate('items')}
        />
        <MenuButton
          label={t('menuSession')}
          hint={session ? t('hintSessionActive', { code: session.code }) : t('hintSessionIdle')}
          onClick={() => onNavigate('session')}
        />
        <MenuButton
          label={t('menuSettings')}
          hint={userEmail ? t('hintSettingsSync') : t('hintSettingsCloud')}
          onClick={() => onNavigate('settings')}
        />
        <MenuButton label={t('menuExit')} hint={t('hintExit')} onClick={exit} />
      </nav>

      <select
        className="select lang-select"
        value={lang}
        onChange={(e) => setLang(e.target.value as (typeof LANGS)[number]['code'])}
        aria-label={t('languageSection')}
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </div>
  )
}
