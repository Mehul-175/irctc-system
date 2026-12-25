import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/admin.api'
import { DataTable, PageHeading, StatCard } from '../../components/admin/AdminPrimitives'

export default function AdminOverviewPage() {
  const [stations, setStations] = useState([])
  const [trains, setTrains] = useState([])
  const [schedules, setSchedules] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([adminApi.listStations({ limit: 100 }), adminApi.listTrains(), adminApi.listSchedules()])
      .then(([stationResult, trainResult, scheduleResult]) => {
        setStations(stationResult.data || [])
        setTrains(trainResult.data || [])
        setSchedules(scheduleResult.data || [])
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [])

  const active = schedules.filter((schedule) => schedule.status === 'ACTIVE')
  const recent = [...schedules].sort((a, b) => new Date(a.departureDate) - new Date(b.departureDate)).slice(0, 5)
  const columns = [
    { key: 'trainNumber', label: 'Train', render: (row) => <div><p className="font-bold text-slate-800">{row.train?.trainName || 'Train'}</p><p className="text-xs text-slate-400">#{row.train?.trainNumber || row.trainId}</p></div> },
    { key: 'route', label: 'Route', render: (row) => { const stops = row.train?.route?.routeStations || []; return stops.length ? `${stops[0].station?.code || stops[0].station?.name} → ${stops.at(-1).station?.code || stops.at(-1).station?.name}` : 'Route not set' } },
    { key: 'departureDate', label: 'Departure', render: (row) => new Date(row.departureDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
    { key: 'status', label: 'Status', render: (row) => <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{row.status}</span> },
  ]

  return <><PageHeading eyebrow="Network at a glance" title="Operations overview" description="A live view of stations, train inventory and scheduled services across your rail network." action={<Link to="/admin/schedules" className="brand-button rounded-xl px-5 py-3 text-sm font-bold text-white">Create schedule <span className="ml-2">↗</span></Link>} />
    {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Could not load operations data: {error}</div>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Registered stations" value={loading ? '—' : stations.length} note="Across the network" icon="⌖" tint="teal" /><StatCard label="Train services" value={loading ? '—' : trains.length} note="In the operating fleet" icon="↝" /><StatCard label="Active schedules" value={loading ? '—' : active.length} note="Currently published" icon="▦" tint="gold" /><StatCard label="Upcoming departures" value={loading ? '—' : schedules.filter((s) => new Date(s.departureDate) >= new Date(new Date().toDateString()) && s.status === 'ACTIVE').length} note="From today onward" icon="◷" tint="teal" /></div>
    <section className="relative mt-6 overflow-hidden rounded-2xl bg-[#1a4c59] px-6 py-7 text-white sm:px-8"><div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-[#ff8c52]/20 blur-3xl" /><div className="relative flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#fff0c5]">Control room</p><h2 className="mt-2 text-2xl font-black">Keep the network moving.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/70">Create infrastructure records first, connect trains to station routes, then publish operating schedules.</p></div><div className="flex flex-wrap gap-2"><Link className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold hover:bg-white/20" to="/admin/stations">Add station</Link><Link className="rounded-xl bg-[#ff8c52] px-4 py-2.5 text-sm font-bold hover:bg-[#ed7744]" to="/admin/trains">Manage trains</Link></div></div></section>
    <div className="mt-6 rounded-2xl border border-[#e7eae6] bg-white shadow-[0_8px_30px_rgba(31,50,47,0.035)]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="font-extrabold text-[#223a3b]">Schedule activity</h2><p className="mt-1 text-xs text-slate-500">The next services configured in your network</p></div><Link to="/admin/schedules" className="text-sm font-bold text-[#d4621a]">All schedules →</Link></div><div className="p-5 sm:p-6"><DataTable columns={columns} rows={recent} empty={loading ? 'Loading schedules…' : 'No schedules have been created yet.'} /></div></div>
  </>
}
