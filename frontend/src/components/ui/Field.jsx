export default function Field({ label, name, error, hint, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      <input
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`}
        {...props}
      />
      {error && <span id={`${name}-error`} className="mt-1.5 block text-xs text-red-600">{error}</span>}
      {!error && hint && <span id={`${name}-hint`} className="mt-1.5 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}
