import { useEffect } from 'react'
import {
  Award,
  Building2,
  Calendar,
  GraduationCap,
  Mail,
  Pencil,
  Phone,
  X,
} from 'lucide-react'

const STATUS_BADGE_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Graduated: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  Inactive: 'bg-amber-50 text-amber-700 ring-amber-600/20',
}

function getInitials(fullName) {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  if (!year || !month || !day) return dateString
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function StudentDetailModal({ student, onClose, onEdit }) {
  useEffect(() => {
    if (!student) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [student, onClose])

  if (!student) return null

  const badgeStyle =
    STATUS_BADGE_STYLES[student.status] ??
    'bg-slate-100 text-slate-700 ring-slate-500/20'

  const details = [
    { label: 'Email Address', value: student.email, icon: Mail },
    {
      label: 'Phone Number',
      value: student.phone || 'Not provided',
      icon: Phone,
    },
    { label: 'Department', value: student.department, icon: Building2 },
    { label: 'Year Level', value: student.year, icon: GraduationCap },
    {
      label: 'Enrollment Date',
      value: formatDate(student.enrollmentDate),
      icon: Calendar,
    },
    {
      label: 'Cumulative GPA',
      value: `${student.gpa.toFixed(2)} / 4.00`,
      icon: Award,
    },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-detail-title"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top banner */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-semibold text-white shadow-sm">
              {getInitials(student.fullName)}
            </div>
            <div className="min-w-0">
              <h2
                id="student-detail-title"
                className="truncate text-lg font-semibold text-slate-900"
              >
                {student.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-medium text-slate-500">
                  {student.id}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeStyle}`}
                >
                  {student.status}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close student details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Details grid */}
        <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
          {details.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
            >
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Icon className="h-3.5 w-3.5 text-slate-400" />
                {label}
              </dt>
              <dd className="mt-1.5 break-words text-sm font-medium text-slate-900 tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={() => onEdit(student)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default StudentDetailModal
