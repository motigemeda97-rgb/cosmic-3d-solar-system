import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
    role: 'status',
  },
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-900',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
    role: 'alert',
  },
}

function Toast({ type = 'success', message, onClose, duration = 3500 }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, duration)
    return () => window.clearTimeout(timer)
  }, [onClose, duration])

  const style = TOAST_STYLES[type] ?? TOAST_STYLES.success
  const Icon = style.icon

  return (
    <div
      role={style.role}
      aria-live="polite"
      className={`fixed right-4 bottom-4 left-4 z-50 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg sm:left-auto sm:max-w-sm ${style.container}`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${style.iconColor}`} />
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export default Toast
