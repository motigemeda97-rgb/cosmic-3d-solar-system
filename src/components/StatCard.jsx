const TONE_STYLES = {
  indigo: {
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-600',
  },
  emerald: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
  },
  amber: {
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-600',
  },
  sky: {
    iconBg: 'bg-sky-50',
    iconText: 'text-sky-600',
  },
}

function StatCard({ label, value, helper, icon: Icon, tone = 'indigo' }) {
  const styles = TONE_STYLES[tone] ?? TONE_STYLES.indigo

  return (
    <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconText}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {helper && (
        <p className="mt-3 text-xs font-medium text-slate-500">{helper}</p>
      )}
    </article>
  )
}

export default StatCard
