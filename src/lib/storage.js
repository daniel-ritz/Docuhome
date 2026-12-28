import { supabase } from './supabase.js'
import { pdfToImage, shrinkImage } from './files.js'
import { t } from './i18n.js'

const DAY_SECONDS = 60 * 60 * 24
const MAX_PDF = 8e6
const bucket = () => supabase.storage.from('docs')

// קישורים זמניים (24 שעות) לקבצים הפרטיים של המשתמש
export async function signPaths(paths) {
  if (!paths.length) return {}
  const { data } = await bucket().createSignedUrls(paths, DAY_SECONDS)
  return Object.fromEntries((data || []).filter((d) => d.signedUrl && d.path).map((d) => [d.path, d.signedUrl]))
}

export const removeFiles = (paths) =>
  paths.length ? bucket().remove(paths).catch(() => {}) : Promise.resolve()

/**
 * מעלה קובץ אחד לתיקייה הפרטית של המשתמש.
 * מחזיר entry (מה ששומרים במוצר) ו-scanBlob (תמונה בשביל ה-AI).
 */
export async function uploadDocument(file, userId) {
  const image = file.type.startsWith('image/')
  if (!image && file.type !== 'application/pdf') throw new Error(t('אפשר להעלות רק תמונות או PDF'))
  if (!image && file.size > MAX_PDF) throw new Error(t('קובץ ה-PDF גדול מדי (עד 8MB)'))

  let blob = file
  if (image) {
    blob = await shrinkImage(file, 1600, 0.72)
    if (blob.size > 260e3) blob = await shrinkImage(file, 1200, 0.6)
  }
  const type = image ? 'image/jpeg' : file.type
  const name = Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
  const path = `${userId}/${name}${image ? '.jpg' : '.pdf'}`
  const { error } = await bucket().upload(path, blob, { contentType: type, upsert: false })
  if (error) throw error

  let scanBlob = null
  try {
    scanBlob = image ? await shrinkImage(file, 2000, 0.85) : await pdfToImage(file)
  } catch {
    // הקובץ נשמר גם אם אי אפשר להכין אותו לסריקה
  }
  return { entry: { path, name: file.name, type, size: blob.size }, scanBlob }
}
