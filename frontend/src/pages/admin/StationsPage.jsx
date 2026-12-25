import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../api/admin.api'
import { AdminDialog, DataTable, PageHeading, useToast, Toast } from '../../components/admin/AdminPrimitives'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'

const blank = { name: '', code: '', city: '', state: '' }

export default function StationsPage() {
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [dialog, setDialog] = useState(false)
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)
  const { toast, show, clear } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await adminApi.listStations({ page, limit: 20, search: query || undefined })
      setRows(response.data || [])
      setTotalPages(response.pagination?.totalPages || 1)
    } catch (error) { show(error.message) } finally { setLoading(false) }
  }, [page, query])

  useEffect(() => { load() }, [load])
  const openCreate = () => { setForm(blank); setDialog(true) }
  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      await adminApi.createStation(form)
      setDialog(false)
      show('Station added to the network.', 'success')
      load()
    } catch (error) { show(error.message) } finally { setSaving(false) }
  }
  const columns = [
    { key: 'station', label: 'Station', render: (row) => <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8f3f1] text-xs font-black text-[#1a4c59]">{row.code?.slice(0, 3)}</span><div><p className="font-bold text-slate-800">{row.name}</p><p className="text-xs text-slate-400">Station ID · {row.id?.slice(0, 8)}</p></div></div> },
    { key: 'code', label: 'Code', render: (row) => <span className="rounded-lg bg-[#fff0c5] px-2.5 py-1 font-mono text-xs font-bold text-[#805117]">{row.code}</span> },
    { key: 'city', label: 'City' }, { key: 'state', label: 'State' },
  ]

  return <><PageHeading eyebrow="Network infrastructure" title="Stations" description="Manage the stops that form your railway network and train routes." action={<Button onClick={openCreate}>＋ Add station</Button>} />
    <section className="rounded-2xl border border-[#e7eae6] bg-white shadow-[0_8px_30px_rgba(31,50,47,0.035)]"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="font-extrabold text-[#223a3b]">Station directory</h2><p className="mt-1 text-xs text-slate-500">Search by station, code or city</p></div><input aria-label="Search stations" value={query} onChange={(e) => { setPage(1); setQuery(e.target.value) }} placeholder="Search stations…" className="brand-ring w-full max-w-xs rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none" /></div><div className="p-5 sm:p-6"><DataTable columns={columns} rows={rows} empty={loading ? 'Loading stations…' : 'No stations match this search.'} /><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500"><span>Page {page} of {totalPages}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-slate-200 px-3 py-2 font-bold disabled:opacity-40">Previous</button><button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-slate-200 px-3 py-2 font-bold disabled:opacity-40">Next</button></div></div></div></section>
    {dialog && <AdminDialog title="Add a station" description="Station codes are stored in uppercase and must contain letters only." onClose={() => setDialog(false)}><form onSubmit={save} className="space-y-4"><Field label="Station name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="New Delhi" required /><div className="grid gap-4 sm:grid-cols-2"><Field label="Station code" name="code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="NDLS" maxLength={10} required /><Field label="City" name="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Delhi" required /></div><Field label="State" name="state" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="Delhi" required /><div className="flex justify-end gap-3 pt-2"><Button variant="secondary" type="button" onClick={() => setDialog(false)}>Cancel</Button><Button type="submit" loading={saving}>Create station</Button></div></form></AdminDialog>}
    <Toast {...toast} onClose={clear} />
  </>
}
