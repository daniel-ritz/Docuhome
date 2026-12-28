import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [text, setText] = useState('')
  const [visible, setVisible] = useState(false)
  const timer = useRef()

  const toast = useCallback((message) => {
    setText(message)
    setVisible(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(false), 2800)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        className={`pointer-events-none fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100%-32px)] -translate-x-1/2 rounded-md bg-inverse-surface px-5 py-3 text-center text-label-lg text-inverse-on-surface transition-opacity duration-enter lg:bottom-lg ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        {text}
      </div>
    </ToastContext.Provider>
  )
}
