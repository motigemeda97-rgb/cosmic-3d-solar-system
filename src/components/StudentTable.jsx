import { useMemo, useState } from 'react'
import {
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { DEPARTMENTS, STATUS_OPTIONS } from '../data/seedStudents.js'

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

function getGpaClass(gpa) {
  if (gpa >= 3.7) return 'text-emerald-700 bg-emerald-50'
  if (gpa >= 3.0) return 'text-slate-700 bg-slate-100'
  return 'text-amber-700 bg-amber-50'
}

function StudentTable({ students, onView, onEdit, onDelete, onAdd }) {
  // Controlled input state lives locally here (State Colocation).
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    departmentFilter !== 'All' ||
    statusFilter !== 'All'

  const filteredStudents = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return students.filter((student) => {
      const matchesSearch =
        normalizedQuery === '' ||
        student.fullName.toLowerCase().includes(normalizedQuery) ||
        student.id.toLowerCase().includes(normalizedQuery) ||
        student.email.toLowerCase().includes(normalizedQuery)

      const matchesDepartment =
        departmentFilter === 'All' || student.department === departmentFilter

      const matchesStatus =
        statusFilter === 'All' || student.status === statusFilter

      return matchesSearch && matchesDepartment && matchesStatus
    })
  }, [students, searchQuery, departmentFilter, statusFilter])

  function handleResetFilters() {
    setSearchQuery('')
    setDepartmentFilter('All')
    setStatusFilter('All')
  }

  return (
    <section
      aria-label="Student directory"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
    >
      {/* Search & filter toolbar */}
      <div className="border-b border-slate-200/80 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Controlled search input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, or email..."
              aria-label="Search students by name, ID, or email"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                aria-label="Clear search query"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Dropdown filters & reset */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Live results summary */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <p className="tabular-nums">
            Showing{' '}
            <span className="font-semibold text-slate-700">
              {filteredStudents.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-slate-700">{students.length}</span>{' '}
            {students.length === 1 ? 'student' : 'students'}
          </p>
          {hasActiveFilters && (
            <span className="font-medium text-indigo-600">Filters active</span>
          )}
        </div>
      </div>

      {/* Empty states */}
      {students.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No student records yet
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Add your first student record to start managing enrollment data.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <SearchX className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No matching students found
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Try adjusting your search query or clearing the active filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700"
          >
            <RotateCcw className="h-4 w-4" />
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table view (hidden below xl so sidebar + table never clip) */}
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <th scope="col" className="py-3.5 pr-4 pl-5">
                    Student
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Student ID
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Department
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Year
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    GPA
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Status
                  </th>
                  <th scope="col" className="py-3.5 pr-5 pl-4 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((student) => {
                  const badgeStyle =
                    STATUS_BADGE_STYLES[student.status] ??
                    'bg-slate-100 text-slate-700 ring-slate-500/20'

                  return (
                    <tr
                      key={student.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="py-4 pr-4 pl-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                            {getInitials(student.fullName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {student.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs font-medium whitespace-nowrap text-slate-600">
                        {student.id}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {student.department}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                        {student.year}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums ${getGpaClass(
                            student.gpa,
                          )}`}
                        >
                          {student.gpa.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeStyle}`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td className="py-4 pr-5 pl-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onView(student)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                            aria-label={`View details for ${student.fullName}`}
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(student)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            aria-label={`Edit ${student.fullName}`}
                            title="Edit student"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(student)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${student.fullName}`}
                            title="Delete student"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & tablet card grid (1 col mobile, 2 col tablet, hidden on xl) */}
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 xl:hidden">
            {filteredStudents.map((student) => {
              const badgeStyle =
                STATUS_BADGE_STYLES[student.status] ??
                'bg-slate-100 text-slate-700 ring-slate-500/20'

              return (
                <article
                  key={student.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                        {getInitials(student.fullName)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {student.fullName}
                        </p>
                        <p className="font-mono text-xs text-slate-500">
                          {student.id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeStyle}`}
                    >
                      {student.status}
                    </span>
                  </div>

                  <p className="mt-3 truncate text-xs text-slate-500">
                    {student.email}
                  </p>

                  <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs">
                    <div className="col-span-2 min-w-0">
                      <dt className="text-slate-400">Department</dt>
                      <dd className="mt-0.5 truncate font-medium text-slate-700">
                        {student.department}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">GPA</dt>
                      <dd className="mt-0.5">
                        <span
                          className={`inline-flex rounded-md px-1.5 py-0.5 font-semibold tabular-nums ${getGpaClass(
                            student.gpa,
                          )}`}
                        >
                          {student.gpa.toFixed(2)}
                        </span>
                      </dd>
                    </div>
                    <div className="col-span-3">
                      <dt className="sr-only">Year Level</dt>
                      <dd className="text-slate-500">{student.year}</dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => onView(student)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      aria-label={`View details for ${student.fullName}`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(student)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      aria-label={`Edit ${student.fullName}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(student)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/50 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                      aria-label={`Delete ${student.fullName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}

export default StudentTable
