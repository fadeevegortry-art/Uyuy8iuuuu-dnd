import { useApp } from '../state/AppContext'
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

  const exit = () => {
    if (confirm('Выйти из приложения? Несохранённые данные останутся на устройстве.')) {
      window.close()
    }
  }

  return (
    <div className="menu-root">
      <div className="menu-crest">⚔</div>
      <h1 className="menu-title">D&amp;D COMPANION</h1>
      <p className="menu-subtitle">Логово твоих героев · в стиле Baldur's Gate 3</p>

      {userEmail && <p className="menu-account">Аккаунт: {userEmail}</p>}

      <nav className="menu-nav">
        <MenuButton
          label="ПЕРСОНАЖИ"
          hint={`Герои · ${characters.length}`}
          onClick={() => onNavigate('characters')}
        />
        <MenuButton
          label="ПРЕДМЕТЫ"
          hint={`Артефакты · ${items.length}`}
          onClick={() => onNavigate('items')}
        />
        <MenuButton
          label="СОВМЕСТНАЯ СЕССИЯ"
          hint={session ? `Активна: ${session.code}` : 'Играть вместе'}
          onClick={() => onNavigate('session')}
        />
        <MenuButton
          label="НАСТРОЙКИ"
          hint={userEmail ? 'Синхронизация' : 'Подключить облако'}
          onClick={() => onNavigate('settings')}
        />
        <MenuButton label="ВЫХОД" hint="Закрыть приложение" onClick={exit} />
      </nav>
    </div>
  )
}
