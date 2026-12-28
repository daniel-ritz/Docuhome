import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { draftToProduct, isImage } from '../lib/products.js'
import { applyScan, scanDocuments, scanErrorText, setEndDate } from '../lib/scan.js'
import { useUploads } from './useUploads.js'
import { t } from '../lib/i18n.js'

const known = ({ name, store, buyDate }) => ({ name, store, buyDate })

// הלוגיקה המשותפת לטופס הוספה, עריכה וסריקה
export function useProductForm(initialDraft) {
  const { getItem, saveItem, fileUrl } = useData()
  const uploadFiles = useUploads()
  const navigate = useNavigate()
  const toast = useToast()
  const [draft, setDraft] = useState(initialDraft)
  const [scan, setScan] = useState(null) // { state: 'busy' | 'error' | 'done', title, message }
  const [dateUpdates, setDateUpdates] = useState([])
  const [busyCount, setBusyCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [nameMissing, setNameMissing] = useState(false)
  // הסריקה נמשכת כמה שניות, ובינתיים המשתמש ממשיך להקליד. לכן קוראים תמיד את הטיוטה העדכנית.
  const latest = useRef(draft)

  const updateDraft = useCallback((change) => {
    const next = structuredClone(latest.current)
    const result = change(next)
    latest.current = next
    setDraft(next)
    return result
  }, [])

  const setField = (e) => {
    const { name, value } = e.target
    if (name === 'name') setNameMissing(false)
    updateDraft((d) => {
      d[name] = value
    })
  }
  const setValue = (name, value) =>
    updateDraft((d) => {
      d[name] = value
    })

  const runScan = async (blobs, paths, { overwrite, main }) => {
    setScan({ state: 'busy' })
    try {
      const result = await scanDocuments(blobs, main === 'again' ? {} : known(latest.current))
      const { filled, summary, kindName, dateUpdates: later } = updateDraft((d) => {
        const applied = applyScan(result, d, paths, overwrite)
        if (main) Object.assign(d, { scanned: true, filled: applied.filled })
        return applied
      })
      setDateUpdates(later)
      const count = filled ? t('מילאתי {filled} שדות. בדקו לפני השמירה.', { filled }) : t('לא מצאתי פרטים חדשים למלא.')
      setScan({
        state: 'done',
        title: main === 'again' ? t('✨ נסרק מחדש') : t('✨ זיהיתי {kindName}', { kindName }),
        message: main === 'again' ? summary : `${summary} ${count}`.trim(),
      })
    } catch (e) {
      setScan({ state: 'error', message: scanErrorText(e, t('הסריקה נכשלה. אפשר למלא את הפרטים ידנית.')) })
    }
  }

  const skipDate = () => setDateUpdates((list) => list.slice(1))
  const acceptDate = (key, value) => {
    skipDate()
    updateDraft((d) => setEndDate(d, key, value))
  }

  const withBusy = async (work) => {
    setBusyCount((n) => n + 1)
    try {
      await work()
    } finally {
      setBusyCount((n) => n - 1)
    }
  }

  // main: הקבלה הראשית במסך ההוספה. היא מחליפה את הקודמת. מה שהוקלד ביד נשאר, ורק פרטים מסריקה קודמת מוחלפים.
  const addFiles = (files, { main = false } = {}) =>
    withBusy(async () => {
      const uploaded = await uploadFiles(files)
      if (!uploaded.length) return
      const overwrite = main && Boolean(latest.current.scanned)
      updateDraft((d) => {
        const entries = uploaded.map((u) => u.entry)
        if (!main) return void d.files.push(...entries)
        const previous = mainFile(d)
        d.files = [...entries, ...d.files.filter((f) => f !== previous)]
        d.scanned = false
      })
      const readable = uploaded.filter((u) => u.scanBlob)
      if (!readable.length) return setScan(null)
      await runScan(readable.map((u) => u.scanBlob), uploaded.map((u) => u.entry.path), { overwrite, main })
    })

  const scanAgain = () => {
    const file = latest.current.files.find(isImage)
    if (!file || busyCount) return
    withBusy(async () => {
      try {
        const response = await fetch(fileUrl(file))
        if (!response.ok) throw new Error('fetch failed')
        await runScan([await response.blob()], [file.path], { overwrite: true, main: 'again' })
      } catch {
        setScan({ state: 'error', message: t('לא הצלחתי לסרוק מחדש. נסו להעלות את התמונה שוב.') })
      }
    })
  }

  const removeFile = (path) => {
    if (mainFile(latest.current)?.path === path) setScan(null)
    updateDraft((d) => {
      if (mainFile(d)?.path === path) d.scanned = false
      d.files = d.files.filter((f) => f.path !== path)
    })
  }

  const save = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const current = latest.current
    if (!String(current.name).trim()) {
      setNameMissing(true)
      form.elements.name?.focus()
      return toast(t('צריך לכתוב שם מוצר'))
    }
    if (busyCount || saving) return
    const existing = current.id && getItem(current.id)
    const product = draftToProduct(current, existing)
    setSaving(true)
    try {
      await saveItem(product)
      toast(existing ? t('המוצר עודכן') : t('המוצר נשמר'))
      navigate(`/product/${product.id}`, { replace: Boolean(existing) })
    } catch (error) {
      toast(t('השמירה נכשלה: {message}', { message: error?.message || t('נסו שוב') }))
      setSaving(false)
    }
  }

  return {
    draft, scan, dateUpdates, nameMissing, busy: busyCount > 0, saving,
    setField, setValue, addFiles, scanAgain, removeFile, save, acceptDate, skipDate,
  }
}

export const mainFile = (draft) => draft.files.find(isImage) || draft.files[0]
