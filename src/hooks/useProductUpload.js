import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { applyScan, scanDocuments, scanErrorText, setEndDate } from '../lib/scan.js'
import { useUploads } from './useUploads.js'
import { t } from '../lib/i18n.js'

// הוספת מסמכים למוצר קיים: העלאה, סריקה ושמירה. ערכים שכבר מולאו לא מוחלפים,
// ועל תאריך סיום מאוחר יותר שואלים (dateUpdates).
export function useProductUpload(productId) {
  const { getItem, updateItem } = useData()
  const uploadFiles = useUploads()
  const toast = useToast()
  const [scan, setScan] = useState(null)
  const [busy, setBusy] = useState(false)
  const [dateUpdates, setDateUpdates] = useState([])

  const addDocuments = async (files) => {
    setBusy(true)
    setScan({ state: 'busy' })
    try {
      const uploaded = await uploadFiles(files)
      if (!uploaded.length) return setScan(null)
      const blobs = uploaded.map((u) => u.scanBlob).filter(Boolean)
      let result = null
      let outcome = null
      let updates = []
      if (blobs.length) {
        const { name, store, buyDate } = getItem(productId)
        try {
          result = await scanDocuments(blobs, { name, store, buyDate })
        } catch (e) {
          outcome = { state: 'error', message: scanErrorText(e, t('הסריקה נכשלה. המסמך נשמר בלי ניתוח.')) }
        }
      }
      await updateItem(productId, (product) => {
        product.files = [...(product.files || []), ...uploaded.map((u) => u.entry)]
        if (!result) return
        const paths = uploaded.map((u) => u.entry.path)
        const { summary, kindName, dateUpdates: later } = applyScan(result, product, paths, false)
        outcome = { state: 'done', title: t('✨ זיהיתי {kindName}', { kindName }), message: summary }
        updates = later
      })
      setScan(outcome)
      setDateUpdates(updates)
      toast(t('המסמך נשמר'))
    } catch {
      setScan(null)
      toast(t('השמירה נכשלה'))
    } finally {
      setBusy(false)
    }
  }

  const skipDate = () => setDateUpdates((list) => list.slice(1))
  const acceptDate = async (key, value) => {
    skipDate()
    try {
      await updateItem(productId, (product) => setEndDate(product, key, value))
      toast(t('התאריך עודכן'))
    } catch {
      toast(t('השמירה נכשלה'))
    }
  }

  return { scan, busy, addDocuments, dateUpdates, acceptDate, skipDate }
}
