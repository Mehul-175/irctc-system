import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Plus, TrainFront } from 'lucide-react'
import { adminApi } from '../../api/admin.api'
import { AdminDialog, DataTable, PageHeading, Toast, useToast } from '../../components/admin/AdminPrimitives'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'

const types = ['LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER']
const blankSeats = () => Object.fromEntries(types.map((type) => [type, { quantity: 0, price: 500 }]))
const newStop = () => ({ stationId: '', arrivalTime: '', departureTime: '', distanceFromOrigin: '0' })

export default function TrainsPage() {
  const [trains, setTrains] = useState([])
  const [stations, setStations] = useState([])
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState('')
  const [form, setForm] = useState({ trainNumber: '', trainName: '', coachName: 'GEN', seats: blankSeats() })
  const [routeTrain, setRouteTrain] = useState('')
  const [stops, setStops] = useState([newStop(), newStop()])
  const [saving, setSaving] = useState(false)
  const { toast, show, clear } = useToast()
  const load = async () => {
    try {
      const [trainResult, stationResult] = await Promise.all([adminApi.listTrains(), adminApi.listStations({ limit: 100 })])
      setTrains(trainResult.data || [])
      setStations(stationResult.data || [])
    } catch (error) { show(error.message) }
  }
  useEffect(() => { load() }, [])
  const visibleTrains = useMemo(() => trains.filter((train) => `${train.trainName} ${train.trainNumber}`.toLowerCase().includes(query.toLowerCase())), [trains, query])
  const totalSeats = types.reduce((total, type) => total + Number(form.seats[type].quantity || 0), 0)

  const createTrain = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      let seatNumber = 1
      const seats = types.flatMap((seatType) => Array.from({ length: Number(form.seats[seatType].quantity) }, () => ({ seatNumber: seatNumber++, seatType, price: Number(form.seats[seatType].price) })))
      if (!seats.length) throw new Error('Set a quantity for at least one seat type.')
      await adminApi.createTrain({ trainNumber: form.trainNumber, trainName: form.trainName, coachName: form.coachName || undefined, seats })
      show('Train and seat inventory created.', 'success')
      setDialog('')
      setForm({ trainNumber: '', trainName: '', coachName: 'GEN', seats: blankSeats() })
      load()
    } catch (error) { show(error.message) } finally { setSaving(false) }
  }

  const createRoute = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const stationsPayload = stops.map((stop, index) => ({ stationId: stop.stationId, sequenceNumber: index + 1, arrivalTime: stop.arrivalTime || null, departureTime: stop.departureTime || null, distanceFromOrigin: Number(stop.distanceFromOrigin || 0) }))
      await adminApi.createRoute({ trainId: routeTrain, stations: stationsPayload })
      show('Route linked to train.', 'success')
      setDialog('')
      load()
    } catch (error) { show(error.message) } finally { setSaving(false) }
  }

  const columns = [
    { key: 'identity', label: 'Train service', render: (train) => <div className="flex items-center gap-3"><span className="grid h-10 w-12 place-items-center rounded-xl bg-[#1a4c59] text-[10px] font-black text-white">{train.trainNumber}</span><div><p className="font-bold text-slate-800">{train.trainName}</p><p className="text-xs text-slate-400">Coach {train.coachName || 'GEN'}</p></div></div> },
    { key: 'totalSeats', label: 'Seats', render: (train) => <div><span className="font-bold text-slate-700">{train.totalSeats || train.seats?.length || 0}</span><p className="mt-1 max-w-52 text-xs text-slate-400">{types.map((type) => { const count = train.seats?.filter((seat) => seat.seatType === type).length || 0; return count ? `${type.replace('_', ' ')} ${count}` : null }).filter(Boolean).join(' · ')}</p></div> },
    { key: 'route', label: 'Route', render: (train) => { const routeStops = train.route?.routeStations || []; return routeStops.length ? <span>{routeStops[0].station?.code} <ArrowRight className="mx-1 inline h-3 w-3 text-[#359fa0]" /> {routeStops.at(-1).station?.code} <span className="ml-1 text-xs text-slate-400">· {routeStops.length} stops</span></span> : <span className="rounded-full bg-[#fff0c5] px-2.5 py-1 text-xs font-bold text-[#9a641f]">Not assigned</span> } },
    { key: 'actions', label: '', render: (train) => <button disabled={Boolean(train.route)} onClick={() => { setRouteTrain(train.id); setStops([newStop(), newStop()]); setDialog('route') }} className="rounded-lg px-3 py-2 text-xs font-bold text-[#1a4c59] hover:bg-[#e8f3f1] disabled:cursor-not-allowed disabled:opacity-40">{train.route ? 'Route assigned' : 'Assign route'}</button> },
  ]

  return <><PageHeading eyebrow="Fleet management" title="Trains & routes" description="Create train services with mixed berth inventory, then map their ordered station stops." action={<Button onClick={() => setDialog('train')}><Plus className="mr-2 h-4 w-4" />Add train</Button>} />
    <section className="rounded-2xl border border-[#e7eae6] bg-white shadow-[0_8px_30px_rgba(31,50,47,0.035)]"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="font-extrabold text-[#223a3b]">Train registry</h2><p className="mt-1 text-xs text-slate-500">{trains.length} services in the fleet</p></div><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a train…" aria-label="Find a train" className="brand-ring w-full max-w-xs rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none" /></div><div className="p-5 sm:p-6"><DataTable columns={columns} rows={visibleTrains} empty="No train services found." /></div></section>
    {dialog === 'train' && <AdminDialog title="Register train service" description="Set a quantity and fare for each berth type. Numbering is generated across all types." onClose={() => setDialog('')}><form onSubmit={createTrain} className="space-y-5"><div className="grid gap-4 sm:grid-cols-2"><Field label="Train number" name="trainNumber" value={form.trainNumber} onChange={(e) => setForm({ ...form, trainNumber: e.target.value })} placeholder="12951" required /><Field label="Train name" name="trainName" value={form.trainName} onChange={(e) => setForm({ ...form, trainName: e.target.value })} placeholder="Mumbai Rajdhani" required /></div><Field label="Coach label" name="coachName" value={form.coachName} onChange={(e) => setForm({ ...form, coachName: e.target.value })} placeholder="GEN" /><div className="overflow-hidden rounded-2xl border border-slate-200"><div className="grid grid-cols-[1fr_92px_126px] gap-3 bg-[#f5f8f6] px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-500 sm:grid-cols-[1fr_112px_150px]"><span>Berth type</span><span>Quantity</span><span>Fare / seat (₹)</span></div>{types.map((type) => <div key={type} className="grid grid-cols-[1fr_92px_126px] items-center gap-3 border-t border-slate-100 px-4 py-3 sm:grid-cols-[1fr_112px_150px]"><span className="text-xs font-bold text-slate-700 sm:text-sm">{type.replace('_', ' ')}</span><input aria-label={`${type} quantity`} type="number" min="0" max="200" value={form.seats[type].quantity} onChange={(e) => setForm({ ...form, seats: { ...form.seats, [type]: { ...form.seats[type], quantity: e.target.value } } })} className="brand-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none" /><input aria-label={`${type} price`} type="number" min="1" value={form.seats[type].price} onChange={(e) => setForm({ ...form, seats: { ...form.seats, [type]: { ...form.seats[type], price: e.target.value } } })} className="brand-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none" /></div>)}</div><div className="rounded-xl bg-[#f2f8f6] px-4 py-3 text-sm text-[#1a4c59]">Total inventory <strong className="ml-1">{totalSeats} seats</strong></div><div className="flex justify-end gap-3 pt-1"><Button variant="secondary" type="button" onClick={() => setDialog('')}>Cancel</Button><Button type="submit" loading={saving}><TrainFront className="mr-2 h-4 w-4" />Create train</Button></div></form></AdminDialog>}
    {dialog === 'route' && <AdminDialog title="Assign train route" description="Stops must be unique and numbered in travel order." onClose={() => setDialog('')}><form onSubmit={createRoute} className="space-y-4"><div className="space-y-3">{stops.map((stop, index) => <div key={index} className="rounded-2xl border border-slate-200 bg-[#fdfdfb] p-4"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-black uppercase tracking-widest text-[#d4621a]">Stop {index + 1} {index === 0 ? '· Origin' : index === stops.length - 1 ? '· Destination' : ''}</span>{stops.length > 2 && <button type="button" onClick={() => setStops(stops.filter((_, i) => i !== index))} className="text-xs font-bold text-red-500">Remove</button>}</div><select required value={stop.stationId} onChange={(e) => setStops(stops.map((s, i) => i === index ? { ...s, stationId: e.target.value } : s))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"><option value="">Choose station</option>{stations.map((station) => <option key={station.id} value={station.id}>{station.code} · {station.name}, {station.city}</option>)}</select><div className="mt-3 grid gap-3 sm:grid-cols-3"><label className="text-xs font-semibold text-slate-500">Arrival<input type="time" disabled={index === 0} value={stop.arrivalTime} onChange={(e) => setStops(stops.map((s, i) => i === index ? { ...s, arrivalTime: e.target.value } : s))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100" /></label><label className="text-xs font-semibold text-slate-500">Departure<input type="time" disabled={index === stops.length - 1} value={stop.departureTime} onChange={(e) => setStops(stops.map((s, i) => i === index ? { ...s, departureTime: e.target.value } : s))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100" /></label><label className="text-xs font-semibold text-slate-500">Distance from origin (km)<input type="number" min="0" step="0.1" value={stop.distanceFromOrigin} onChange={(e) => setStops(stops.map((s, i) => i === index ? { ...s, distanceFromOrigin: e.target.value } : s))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" /></label></div></div>)}</div><button type="button" onClick={() => setStops([...stops, newStop()])} className="rounded-lg px-3 py-2 text-sm font-bold text-[#1a4c59] hover:bg-[#e8f3f1]"><Plus className="mr-1 inline h-4 w-4" />Add stop</button><div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><Button variant="secondary" type="button" onClick={() => setDialog('')}>Cancel</Button><Button type="submit" loading={saving}>Save route</Button></div></form></AdminDialog>}
    <Toast {...toast} onClose={clear} />
  </>
}
