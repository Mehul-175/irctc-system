import { useEffect, useMemo, useState } from 'react'
import { adminApi } from '../../api/admin.api'
import { AdminDialog, DataTable, PageHeading, Toast, useToast } from '../../components/admin/AdminPrimitives'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'

const dateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([])
  const [trains, setTrains] = useState([])
  const [status, setStatus] = useState('ALL')
  const [dialog, setDialog] = useState(false)
  const [form, setForm] = useState({ trainId: '', departureDate: dateString(new Date()) })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const { toast, show, clear } = useToast()
  const load = async () => {
    setLoading(true)
    try {
      const [scheduleResponse, trainResponse] = await Promise.all([adminApi.listSchedules(), adminApi.listTrains()])
      setSchedules(scheduleResponse.data || [])
      setTrains(trainResponse.data || [])
    } catch (error) { show(error.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const filtered = useMemo(() => schedules.filter((schedule) => status === 'ALL' || schedule.status === status), [schedules, status])
  const create = async (event) => {
    event.preventDefault()
    setSaving(true)
    try { await adminApi.createSchedule(form); setDialog(false); show('Schedule created and published.', 'success'); load() } catch (error) { show(error.message) } finally { setSaving(false) }
  }
  const cancel = async (schedule) => {
    if (!window.confirm(`Cancel the service ${schedule.train?.trainName || schedule.trainId} on ${new Date(schedule.departureDate).toLocaleDateString('en-IN')}?`)) return
    try { await adminApi.cancelSchedule(schedule.id); show('Schedule cancelled.', 'success'); load() } catch (error) { show(error.message) }
  }
  const columns = [
    { key: 'service', label: 'Service', render: (row) => <div className="flex items-center gap-3"><span className="grid h-10 w-12 place-items-center rounded-xl bg-[#1a4c59] text-[10px] font-black text-white">{row.train?.trainNumber || '—'}</span><div><p className="font-bold text-slate-800">{row.train?.trainName || 'Train service'}</p><p className="text-xs text-slate-400">{row.train?.coachName || 'Coach'} · {row.train?.totalSeats || 0} seats</p></div></div> },
    { key: 'journey', label: 'Journey', render: (row) => { const route = row.train?.route?.routeStations || []; return route.length ? <div><p className="font-bold text-slate-700">{route[0].station?.city || route[0].station?.name} <span className="px-1 text-[#359fa0]">→</span> {route.at(-1).station?.city || route.at(-1).station?.name}</p><p className="mt-1 text-xs text-slate-400">{route.length} station stops</p></div> : 'No route configured' } },
    { key: 'departureDate', label: 'Departure date', render: (row) => <div><p className="font-bold text-slate-700">{new Date(row.departureDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long' })}</p><p className="text-xs text-slate-400">{new Date(row.departureDate).getFullYear()}</p></div> },
    { key: 'status', label: 'Status', render: (row) => <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{row.status}</span> },
    { key: 'actions', label: '', render: (row) => row.status === 'ACTIVE' ? <button onClick={() => cancel(row)} className="rounded-lg px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Cancel service</button> : <span className="px-3 text-xs text-slate-300">Closed</span> },
  ]

  return <><PageHeading eyebrow="Service planning" title="Schedules" description="Publish train departure dates and manage active or cancelled services." action={<Button onClick={() => { setForm({ trainId: trains.find((train) => train.route)?.id || '', departureDate: dateString(new Date()) }); setDialog(true) }}>＋ Create schedule</Button>} />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e7eae6] bg-white p-4"><div><p className="text-sm font-bold text-[#223a3b]">Service calendar</p><p className="mt-1 text-xs text-slate-500">{schedules.length} total schedules</p></div><div className="flex rounded-xl bg-slate-100 p-1">{['ALL', 'ACTIVE', 'CANCELLED'].map((item) => <button key={item} onClick={() => setStatus(item)} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${status === item ? 'bg-white text-[#1a4c59] shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{item === 'ALL' ? 'All services' : item.charAt(0) + item.slice(1).toLowerCase()}</button>)}</div></div>
    <section className="rounded-2xl border border-[#e7eae6] bg-white p-5 shadow-[0_8px_30px_rgba(31,50,47,0.035)] sm:p-6"><DataTable columns={columns} rows={filtered} empty={loading ? 'Loading schedules…' : 'No schedules in this view.'} /></section>
    {dialog && <AdminDialog title="Publish a schedule" description="A train must have a route and seats before it can be scheduled." onClose={() => setDialog(false)}><form onSubmit={create} className="space-y-5"><label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Train service</span><select required value={form.trainId} onChange={(event) => setForm({ ...form, trainId: event.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"><option value="">Select train</option>{trains.map((train) => <option key={train.id} value={train.id} disabled={!train.route || !train.seats?.length}>{train.trainNumber} · {train.trainName}{!train.route ? ' (route required)' : ''}</option>)}</select></label><Field label="Departure date" name="departureDate" type="date" min={dateString(new Date())} value={form.departureDate} onChange={(event) => setForm({ ...form, departureDate: event.target.value })} required /><div className="rounded-xl bg-[#fff8e8] px-4 py-3 text-sm leading-6 text-[#795a2d]">Creating the schedule publishes the service to inventory and search through the backend event flow.</div><div className="flex justify-end gap-3"><Button type="button" variant="secondary" onClick={() => setDialog(false)}>Cancel</Button><Button type="submit" loading={saving}>Publish schedule</Button></div></form></AdminDialog>}
    <Toast {...toast} onClose={clear} />
  </>
}
