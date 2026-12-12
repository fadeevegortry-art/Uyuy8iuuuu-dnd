import { useState } from 'react'
import { useApp } from './state/AppContext'
import type { Screen } from './types'
import MainMenu from './screens/MainMenu'
import CharactersScreen from './screens/CharactersScreen'
import CharacterEditor from './screens/CharacterEditor'
import ItemsScreen from './screens/ItemsScreen'
import SessionScreen from './screens/SessionScreen'
import SettingsScreen from './screens/SettingsScreen'

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [editId, setEditId] = useState<string | null>(null)
  const { session } = useApp()

  const openEditor = (id: string | null) => {
    setEditId(id)
    setScreen('editor')
  }

  const goto = (s: Screen) => {
    setScreen(s)
  }

  return (
    <div className="app-frame">
      {screen === 'menu' && <MainMenu onNavigate={goto} />}
      {screen === 'characters' && (
        <CharactersScreen onBack={() => goto('menu')} onEdit={openEditor} />
      )}
      {screen === 'editor' && (
        <CharacterEditor characterId={editId} onBack={() => goto('characters')} />
      )}
      {screen === 'items' && <ItemsScreen onBack={() => goto('menu')} />}
      {screen === 'session' && (
        <SessionScreen
          onBack={() => goto('menu')}
          onEdit={openEditor}
          active={session?.code ?? null}
        />
      )}
      {screen === 'settings' && <SettingsScreen onBack={() => goto('menu')} />}
    </div>
  )
}
