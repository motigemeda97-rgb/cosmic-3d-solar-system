import { useEffect } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'

function DeleteConfirmModal({ student, onCancel, onConfirm }) {
  useEffect(() => {
    if (!student) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function handleKeyDown(event) {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [student, onCancel])

  if (!student) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cancel deletion"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h2
            id="delete-modal-title"
            className="mt-4 text-lg font-semibold text-slate-900"
          >
            Delete Student Record?
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Are you sure you want to permanently remove this student? This action
            cannot be undone.
          </p>

          <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50/60 p-3.5">
            <p className="text-sm font-semibold text-slate-900">
              {student.fullName}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              <span className="font-mono">{student.id}</span> · {student.department}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(student.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            Delete Student
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteConfirmModal
