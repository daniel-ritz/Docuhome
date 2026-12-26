import { useCallback } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { uploadDocument } from '../lib/storage.js'

// מעלה כמה קבצים. קובץ שנכשל מדווח בהודעה והשאר ממשיכים.
export function useUploads() {
  const { user } = useAuth()
  const { addUrls } = useData()
  const toast = useToast()
  return useCallback(
    async (files) => {
      const uploaded = []
      for (const file of files) {
        try {
          uploaded.push(await uploadDocument(file, user.id))
        } catch (e) {
          toast(`לא הצלחתי להעלות את ${file.name}${e?.message ? `: ${e.message}` : ''}`)
        }
      }
      await addUrls(uploaded.map((u) => u.entry.path))
      return uploaded
    },
    [user, addUrls, toast],
  )
}
