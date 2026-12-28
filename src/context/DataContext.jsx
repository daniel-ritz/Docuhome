import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { removeFiles, signPaths } from '../lib/storage.js'
import { useAuth } from './AuthContext.jsx'
import { t } from '../lib/i18n.js'

const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

const filePaths = (items) => items.flatMap((i) => [i.photo, ...(i.files || [])].map((f) => f?.path)).filter(Boolean)
const check = ({ data, error }) => {
  if (error) throw error
  return data
}
const now = () => new Date().toISOString()

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [items, setItemsState] = useState([])
  const [settings, setSettingsState] = useState({})
  const [urls, setUrls] = useState({})
  const [readyFor, setReadyFor] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [lastSync, setLastSync] = useState(null)
  // העתק עדכני לפעולות ארוכות, כמו סריקה שמסתיימת אחרי שהמסך התחלף
  const itemsRef = useRef(items)
  const settingsRef = useRef(settings)

  const setItems = useCallback((next) => {
    itemsRef.current = next
    setItemsState(next)
  }, [])
  const setSettings = useCallback((next) => {
    settingsRef.current = next
    setSettingsState(next)
  }, [])

  const addUrls = useCallback(async (paths) => {
    try {
      const signed = await signPaths(paths)
      setUrls((prev) => ({ ...prev, ...signed }))
    } catch {
      // בלי קישור התמונה פשוט לא תוצג
    }
  }, [])

  const userId = user?.id
  const metaName = user?.user_metadata?.full_name || ''

  const saveSettings = useCallback(
    async (patch) => {
      const next = { ...settingsRef.current, ...patch }
      check(await supabase.from('settings').upsert({ user_id: userId, data: next, updated_at: now() }))
      setSettings(next)
      setLastSync(new Date())
    },
    [userId, setSettings],
  )

  useEffect(() => {
    if (!userId) {
      setItems([])
      setSettings({})
      setUrls({})
      setReadyFor(null)
      return
    }
    let active = true
    setLoadError('')
    ;(async () => {
      try {
        const [rows, saved] = await Promise.all([
          supabase.from('items').select('id,data').then(check),
          supabase.from('settings').select('data').maybeSingle().then(check),
        ])
        if (!active) return
        const loaded = rows.map((r) => ({ ...r.data, id: r.id }))
        await addUrls(filePaths(loaded))
        if (!active) return
        setItems(loaded)
        setSettings(saved?.data || {})
        setLastSync(new Date())
        setReadyFor(userId)
      } catch (e) {
        if (!active) return
        setLoadError(t('לא הצלחתי לטעון את הנתונים: {message}', { message: e?.message || '' }))
        supabase.auth.signOut({ scope: 'local' })
      }
    })()
    return () => {
      active = false
    }
  }, [userId, addUrls, setItems, setSettings])

  const ready = Boolean(userId) && readyFor === userId

  // בכניסה הראשונה שומרים בפרופיל את השם שנכתב בהרשמה
  useEffect(() => {
    if (!ready || !metaName || settingsRef.current.profile?.name) return
    saveSettings({ profile: { ...settingsRef.current.profile, name: metaName, email: user.email } }).catch(() => {})
  }, [ready, metaName, saveSettings, user])

  const saveItem = useCallback(
    async (item) => {
      const next = { ...item, updated: Date.now() }
      const { id, ...data } = next
      check(await supabase.from('items').upsert({ id, data, updated_at: now() }))
      const list = itemsRef.current
      setItems(list.some((i) => i.id === id) ? list.map((i) => (i.id === id ? next : i)) : [...list, next])
      setLastSync(new Date())
      await addUrls(filePaths([next]))
    },
    [addUrls, setItems],
  )

  const getItem = useCallback((id) => itemsRef.current.find((i) => i.id === id), [])

  // change מקבלת העתק של המוצר ומשנה אותו
  const updateItem = useCallback(
    async (id, change) => {
      const current = getItem(id)
      if (!current) throw new Error(t('המוצר לא נמצא'))
      const copy = structuredClone(current)
      change(copy)
      await saveItem(copy)
    },
    [getItem, saveItem],
  )

  const deleteItem = useCallback(
    async (id) => {
      const item = getItem(id)
      check(await supabase.from('items').delete().eq('id', id))
      setItems(itemsRef.current.filter((i) => i.id !== id))
      removeFiles(filePaths(item ? [item] : []))
    },
    [getItem, setItems],
  )

  const value = useMemo(
    () => ({
      items,
      settings,
      ready,
      loadError,
      clearLoadError: () => setLoadError(''),
      lastSync,
      soonDays: Number(settings.notify?.days) || 30,
      displayName: settings.profile?.name || metaName,
      fileUrl: (file) => (file.path ? urls[file.path] || '' : file.data || ''),
      addUrls,
      getItem,
      saveItem,
      updateItem,
      deleteItem,
      saveSettings,
    }),
    [items, settings, urls, ready, loadError, lastSync, metaName, addUrls, getItem, saveItem, updateItem, deleteItem, saveSettings],
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
