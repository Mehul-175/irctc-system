import { useState } from 'react'

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="brand-coral-text text-xs font-black uppercase tracking-[0.2em]">{eyebrow}</p><h1 className="mt-2 text-3xl font-black tracking-tight text-[#1a3334] sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p></div>{action}</div>
}

export function Panel({ title, description, action, children, className = '' }) {
  return <section className={`rounded-2xl border border-[#e7eae6] bg-white shadow-[0_8px_30px_rgba(31,50,47,0.035)] ${className}`}><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="font-extrabold text-[#223a3b]">{title}</h2>{description && <p className="mt-1 text-xs text-slate-500">{description}</p>}</div>{action}</div><div className="p-5 sm:p-6">{children}</div></section>
}

export function StatCard({ label, value, note, icon, tint = 'coral' }) {
  const palette = tint === 'teal' ? 'bg-[#e8f3f1] text-[#1a4c59]' : tint === 'gold' ? 'bg-[#fff0c5] text-[#a65b18]' : 'bg-[#fff0e9] text-[#d4621a]'
  return <article className="rounded-2xl border border-[#e7eae6] bg-white p-5 shadow-[0_8px_30px_rgba(31,50,47,0.035)]"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-3 text-3xl font-black tracking-tight text-[#1a3334]">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></div><span className={`grid h-11 w-11 place-items-center rounded-xl text-lg font-bold ${palette}`}>{icon}</span></div></article>
}

export function DataTable({ columns, rows, empty = 'Nothing here yet.' }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead><tr className="border-b border-slate-100">{columns.map((column) => <th key={column.key} className="px-3 pb-3 text-[11px] font-black uppercase tracking-[0.12em] text-slate-400">{column.label}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, i) => <tr key={row.id || i} className="border-b border-slate-50 last:border-0 hover:bg-[#fdfbf7]">{columns.map((column) => <td key={column.key} className="px-3 py-4 text-sm text-slate-600">{column.render ? column.render(row) : row[column.key] ?? '—'}</td>)}</tr>) : <tr><td colSpan={columns.length} className="px-3 py-12 text-center text-sm text-slate-400">{empty}</td></tr>}</tbody></table></div>
}

export function AdminDialog({ title, description, onClose, children }) {
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#102b2b]/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section role="dialog" aria-modal="true" className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"><header className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-6 py-5"><div><h2 className="text-xl font-black text-[#1a3334]">{title}</h2>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div><button onClick={onClose} aria-label="Close dialog" className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">×</button></header><div className="p-6">{children}</div></section></div>
}

export function Toast({ message, type = 'error', onClose }) {
  if (!message) return null
  return <div className={`fixed bottom-5 right-5 z-[60] flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl ${type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-800'}`} role="status"><span className="text-sm font-semibold">{message}</span><button onClick={onClose} aria-label="Dismiss" className="ml-2 opacity-60">×</button></div>
}

export function useToast() {
  const [toast, setToast] = useState(null)
  const show = (message, type = 'error') => { setToast({ message, type }); window.setTimeout(() => setToast(null), 4500) }
  return { toast, show, clear: () => setToast(null) }
}
