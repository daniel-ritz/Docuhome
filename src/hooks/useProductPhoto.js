import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { removeFiles, uploadDocument } from '../lib/storage.js'
import { t } from '../lib/i18n.js'

// החלפה והסרה של תמונת המוצר. התמונה נשמרת בשדה photo, בנפרד מהמסמכים, ולא נשלחת ל-AI.
export function useProductPhoto(productId) {
  const { user } = useAuth()
  const { getItem, updateItem } = useData()
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  const change = async (makePhoto, message) => {
    setBusy(true)
    let uploaded = null
    try {
      uploaded = await makePhoto()
      const previous = getItem(productId)?.photo
      await updateItem(productId, (product) => {
        if (uploaded) product.photo = uploaded
        else delete product.photo
      })
      if (previous?.path) removeFiles([previous.path])
      toast(message)
    } catch (e) {
      // התמונה עלתה אבל המוצר לא נשמר: לא משאירים קובץ מיותר
      if (uploaded) removeFiles([uploaded.path])
      toast(t('התמונה לא נשמרה') + (e?.message ? `: ${e.message}` : ''))
    } finally {
      setBusy(false)
    }
  }

  const setPhoto = ([file]) =>
    change(async () => {
      if (!file.type.startsWith('image/')) throw new Error(t('אפשר לבחור רק תמונה'))
      return (await uploadDocument(file, user.id)).entry
    }, t('תמונת המוצר נשמרה'))
  const removePhoto = () => change(async () => null, t('התמונה הוסרה'))

  return { busy, setPhoto, removePhoto }
}
