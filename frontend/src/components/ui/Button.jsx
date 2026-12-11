export default function Button({ children, loading = false, variant = 'primary', className = '', ...props }) {
  const styles = variant === 'secondary'
    ? 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
    : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700'

  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center rounded-xl px-5 text-sm font-bold transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${styles} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </button>
  )
}
