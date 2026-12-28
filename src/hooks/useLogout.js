import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { t } from '../lib/i18n.js'

export function useLogout() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  return async () => {
    navigate('/')
    const { error } = await signOut()
    if (error) toast(t('היציאה נכשלה. נסו שוב'))
  }
}
