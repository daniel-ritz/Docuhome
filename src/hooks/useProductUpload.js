import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { applyScan, scanDocuments, scanErrorText } from '../lib/scan.js'
import { useUploads } from './useUploads.js'
import { t } from '../lib/i18n.js'

// הוספת מסמכים למוצר קיים: העלאה, סריקה ושמירה. ערכים שכבר מולאו לא מוחלפים.
export function useProductUpload(productId) {
  const { getItem, updateItem } = useData()
  const uploadFiles = useUploads()
  const toast = useToast()
  const [scan, setScan] = useState(null)
  const [busy, setBusy] = useState(false)

  const addDocuments = async (files) => {
    setBusy(true)
    setScan({ state: 'busy' })
    try {
      const uploaded = await uploadFiles(files)
      if (!uploaded.length) return setScan(null)
      const blobs = uploaded.map((u) => u.scanBlob).filter(Boolean)
      let result = null
      let outcome = null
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
        const { summary, kindName } = applyScan(result, product, paths, false)
        outcome = { state: 'done', title: t('✨ זיהיתי {kindName}', { kindName }), message: summary }
      })
      setScan(outcome)
      toast(t('המסמך נשמר'))
    } catch {
      setScan(null)
      toast(t('השמירה נכשלה'))
    } finally {
      setBusy(false)
    }
  }

  return { scan, busy, addDocuments }
}
