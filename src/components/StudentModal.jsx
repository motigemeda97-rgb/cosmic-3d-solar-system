import { useEffect, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import {
  DEPARTMENTS,
  STATUS_OPTIONS,
  YEAR_LEVELS,
} from '../data/seedStudents.js'
import { validateStudent } from '../utils/validation.js'

function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function buildInitialForm(student) {
  if (student) {
    return {
      id: student.id,
      fullName: student.fullName,
      email: student.email,
      phone: student.phone ?? '',
      department: student.department,
      year: student.year,
      gpa: String(student.gpa),
      status: student.status,
      enrollmentDate: student.enrollmentDate,
    }
  }

  return {
    id: '',
    fullName: '',
    email: '',
    phone: '',
    department: DEPARTMENTS[0],
    year: YEAR_LEVELS[0],
    gpa: '',
    status: STATUS_OPTIONS[0],
    enrollmentDate: getTodayDateString(),
  }
}

function inputClassName(hasError) {
  return `w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
  }`
}

function StudentModal({ mode, student, existingStudents, onClose, onSave }) {
  const isEditing = mode === 'edit' && Boolean(student)
  const [formData, setFormData] = useState(() => buildInitialForm(student))
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)

  useEffect(() => {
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
  }, [onClose])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear the error for this field as soon as the user starts fixing it.
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)

    const result = validateStudent(
      formData,
      existingStudents,
      isEditing ? student.id : null,
    )

    if (!result.isValid) {
      setErrors(result.errors)
      return
    }

    onSave(result.sanitizedData, isEditing ? student.id : null)
  }

  const errorCount = Object.keys(errors).length

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="student-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? 'Edit Student Record' : 'Add New Student'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? `Updating profile for ${student.fullName} (${student.id})`
                : 'Fill in the student details below. Fields marked * are required.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {hasSubmitted && errorCount > 0 && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-600" />
                <p>
                  Please fix {errorCount}{' '}
                  {errorCount === 1 ? 'error' : 'errors'} before saving.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Student ID */}
              <div>
                <label
                  htmlFor="field-id"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Student ID <span className="text-rose-500">*</span>
                </label>
                <input
                  id="field-id"
                  name="id"
                  type="text"
                  autoFocus
                  value={formData.id}
                  onChange={handleChange}
                  placeholder="STU-2026-009"
                  aria-invalid={Boolean(errors.id)}
                  className={`${inputClassName(Boolean(errors.id))} font-mono uppercase`}
                />
                {errors.id && (
                  <p className="mt-1 text-xs text-rose-600">{errors.id}</p>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="field-fullName"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="field-fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Nadia Mansour"
                  aria-invalid={Boolean(errors.fullName)}
                  className={inputClassName(Boolean(errors.fullName))}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="field-email"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="field-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@uni.edu"
                  aria-invalid={Boolean(errors.email)}
                  className={inputClassName(Boolean(errors.email))}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="field-phone"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Phone <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  id="field-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 555-0199"
                  aria-invalid={Boolean(errors.phone)}
                  className={inputClassName(Boolean(errors.phone))}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
                )}
              </div>

              {/* Department */}
              <div>
                <label
                  htmlFor="field-department"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  id="field-department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.department)}
                  className={inputClassName(Boolean(errors.department))}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-1 text-xs text-rose-600">{errors.department}</p>
                )}
              </div>

              {/* Year Level */}
              <div>
                <label
                  htmlFor="field-year"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Year Level <span className="text-rose-500">*</span>
                </label>
                <select
                  id="field-year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.year)}
                  className={inputClassName(Boolean(errors.year))}
                >
                  {YEAR_LEVELS.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                {errors.year && (
                  <p className="mt-1 text-xs text-rose-600">{errors.year}</p>
                )}
              </div>

              {/* GPA */}
              <div>
                <label
                  htmlFor="field-gpa"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  GPA (0.00 – 4.00) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="field-gpa"
                  name="gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={formData.gpa}
                  onChange={handleChange}
                  placeholder="3.50"
                  aria-invalid={Boolean(errors.gpa)}
                  className={`${inputClassName(Boolean(errors.gpa))} tabular-nums`}
                />
                {errors.gpa && (
                  <p className="mt-1 text-xs text-rose-600">{errors.gpa}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="field-status"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Status <span className="text-rose-500">*</span>
                </label>
                <select
                  id="field-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.status)}
                  className={inputClassName(Boolean(errors.status))}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="mt-1 text-xs text-rose-600">{errors.status}</p>
                )}
              </div>

              {/* Enrollment Date */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="field-enrollmentDate"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Enrollment Date <span className="text-rose-500">*</span>
                </label>
                <input
                  id="field-enrollmentDate"
                  name="enrollmentDate"
                  type="date"
                  value={formData.enrollmentDate}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.enrollmentDate)}
                  className={inputClassName(Boolean(errors.enrollmentDate))}
                />
                {errors.enrollmentDate && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.enrollmentDate}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700"
            >
              {isEditing ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default StudentModal
