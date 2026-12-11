export default function Notice({ type = 'error', children }) {
  const styles = type === 'success'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : 'border-red-200 bg-red-50 text-red-700'

  return <div role="alert" className={`rounded-xl border px-4 py-3 text-sm leading-5 ${styles}`}>{children}</div>
}
