import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Character, Item, SessionInfo } from '../types'
import { supabase, getSavedConfig } from '../lib/supabase'
import { useI18n } from '../i18n'
import {
  loadLocalCharacters,
  saveLocalCharacters,
  loadLocalItems,
  saveLocalItems,
  loadLocalSession,
  saveLocalSession,
} from '../lib/storage'

interface AppState {
  characters: Character[]
  items: Item[]
  session: SessionInfo | null
  cloudEnabled: boolean
  userEmail: string | null
  syncing: boolean
  upsertCharacter: (c: Character) => void
  deleteCharacter: (id: string) => void
  patchCharacter: (id: string, patch: Partial<Character>) => void
  upsertItem: (i: Item) => void
  deleteItem: (id: string) => void
  joinSession: (code: string, isHost: boolean) => void
  leaveSession: () => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  refreshCloud: () => Promise<void>
}

const Ctx = createContext<AppState | null>(null)

export function useApp(): AppState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

function mergeCharacters(local: Character[], remote: Character[]): Character[] {
  const byId = new Map<string, Character>()
  for (const c of local) byId.set(c.id, c)
  for (const c of remote) {
    const existing = byId.get(c.id)
    if (!existing || c.updatedAt > existing.updatedAt) byId.set(c.id, c)
  }
  return [...byId.values()].sort((a, b) => b.updatedAt - a.updatedAt)
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [characters, setCharacters] = useState<Character[]>(() => loadLocalCharacters())
  const [items, setItems] = useState<Item[]>(() => loadLocalItems())
  const [session, setSession] = useState<SessionInfo | null>(() => loadLocalSession())
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const sessionRef = useRef<SessionInfo | null>(session)
  sessionRef.current = session

  useEffect(() => {
    saveLocalCharacters(characters)
  }, [characters])
  useEffect(() => {
    saveLocalItems(items)
  }, [items])
  useEffect(() => {
    saveLocalSession(session)
  }, [session])

  const upsertCharacter = useCallback((c: Character) => {
    const updated = { ...c, updatedAt: Date.now() }
    setCharacters((prev) => {
      const idx = prev.findIndex((x) => x.id === c.id)
      if (idx === -1) return [updated, ...prev]
      const copy = [...prev]
      copy[idx] = updated
      return copy
    })
    pushCharacter(updated)
  }, [])

  const patchCharacter = useCallback((id: string, patch: Partial<Character>) => {
    setCharacters((prev) => {
      const idx = prev.findIndex((x) => x.id === id)
      if (idx === -1) return prev
      const updated = { ...prev[idx], ...patch, updatedAt: Date.now() }
      pushCharacter(updated)
      const copy = [...prev]
      copy[idx] = updated
      return copy
    })
  }, [])

  const deleteCharacter = useCallback((id: string) => {
    setCharacters((prev) => prev.filter((c) => c.id !== id))
    const sb = supabase()
    if (sb) void sb.from('characters').delete().eq('id', id)
  }, [])

  const upsertItem = useCallback((i: Item) => {
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.id === i.id)
      if (idx === -1) return [i, ...prev]
      const copy = [...prev]
      copy[idx] = i
      return copy
    })
    const sb = supabase()
    if (sb) {
      sb.auth.getUser().then(({ data }: { data: { user: { id: string; email?: string } | null } }) => {
        void sb.from('items').upsert({ id: i.id, owner: data.user?.id ?? null, data: i })
      })
    }
  }, [])

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
    const sb = supabase()
    if (sb) void sb.from('items').delete().eq('id', id)
  }, [])

  const joinSession = useCallback((code: string, isHost: boolean) => {
    const normalized = code.trim().toUpperCase()
    setSession({ code: normalized, isHost })
    setCharacters((prev) =>
      prev.map((c) => {
        if (c.sessionCode && c.sessionCode !== normalized) {
          const updated = { ...c, sessionCode: normalized, updatedAt: Date.now() }
          pushCharacter(updated)
          return updated
        }
        return c
      }),
    )
  }, [])

  const leaveSession = useCallback(() => {
    setSession(null)
    const sb = supabase()
    if (sb) {
      sb.removeAllChannels()
    }
  }, [])

  const pushCharacter = useCallback((c: Character) => {
    const sb = supabase()
    const current = sessionRef.current
    if (!sb) return
    const withSession = current ? { ...c, sessionCode: current.code } : c
    sb.auth.getUser().then(({ data }: { data: { user: { id: string; email?: string } | null } }) => {
      void sb.from('characters').upsert({
        id: withSession.id,
        owner: data.user?.id ?? null,
        session_code: current ? current.code : null,
        data: withSession,
        updated_at: new Date(withSession.updatedAt).toISOString(),
      })
    })
  }, [])

  const refreshCloud = useCallback(async () => {
    const sb = supabase()
    if (!sb) return
    setSyncing(true)
    try {
      const { data } = await sb.from('characters').select('data')
      if (data) {
        const remote = data
          .map((row: { data: Character }) => row.data)
          .filter((c) => !!c && !!c.id)
        setCharacters((prev) => mergeCharacters(prev, remote))
      }
      const { data: itemRows } = await sb.from('items').select('data')
      if (itemRows) {
        const remoteItems = itemRows
          .map((row: { data: Item }) => row.data)
          .filter((i) => !!i && !!i.id)
        setItems((prev) => {
          const byId = new Map(prev.map((i) => [i.id, i]))
          for (const i of remoteItems) byId.set(i.id, i)
          return [...byId.values()].sort((a, b) => b.createdAt - a.createdAt)
        })
      }
    } finally {
      setSyncing(false)
    }
  }, [])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const sb = supabase()
      if (!sb) throw new Error(t('supabaseNotConfigured'))
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) throw error
      setUserEmail(email)
      await refreshCloud()
    },
    [refreshCloud, t],
  )

  const signUp = useCallback(
    async (email: string, password: string) => {
      const sb = supabase()
      if (!sb) throw new Error(t('supabaseNotConfigured'))
      const { error } = await sb.auth.signUp({ email, password })
      if (error) throw error
      setUserEmail(email)
    },
    [t],
  )

  const signOut = useCallback(async () => {
    const sb = supabase()
    if (sb) await sb.auth.signOut()
    setUserEmail(null)
  }, [])

  useEffect(() => {
    const sb = supabase()
    if (!sb) return
    sb.auth.getUser().then(({ data }: { data: { user: { id: string; email?: string } | null } }) => {
      if (data.user?.email) {
        setUserEmail(data.user.email)
        void refreshCloud()
      }
    })
    const { data } = sb.auth.onAuthStateChange((_event: string, authSession: import('@supabase/supabase-js').Session | null) => {
      setUserEmail(authSession?.user?.email ?? null)
      if (authSession?.user) void refreshCloud()
    })
    return () => data.subscription.unsubscribe()
  }, [refreshCloud])

  useEffect(() => {
    const sb = supabase()
    const current = sessionRef.current
    if (!sb || !current) return
    const channel = sb
      .channel(`session:${current.code}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'characters',
          filter: `session_code=eq.${current.code}`,
        },
        (payload: { new: Record<string, unknown> | null }) => {
          const row = payload.new as { data?: Character } | null
          const c = row?.data
          if (!c || !c.id) return
          setCharacters((prev) => {
            const idx = prev.findIndex((x) => x.id === c.id)
            if (idx === -1) return [c, ...prev]
            if (c.updatedAt <= prev[idx].updatedAt) return prev
            const copy = [...prev]
            copy[idx] = c
            return copy
          })
        },
      )
      .subscribe()
    return () => {
      void sb.removeChannel(channel)
    }
  }, [session])

  const cloudEnabled = useMemo(() => getSavedConfig() !== null, [userEmail])

  const value: AppState = {
    characters,
    items,
    session,
    cloudEnabled,
    userEmail,
    syncing,
    upsertCharacter,
    deleteCharacter,
    patchCharacter,
    upsertItem,
    deleteItem,
    joinSession,
    leaveSession,
    signIn,
    signUp,
    signOut,
    refreshCloud,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function generateSessionCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return code
}

