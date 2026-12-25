import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth.api'
import { useAuthStore } from '../store/auth.store'
import { TrainFront } from 'lucide-react'
import railwayHero from '../assets/railway-hero.png'

const upcoming = [
  { icon: '⌕', title: 'Find a train', text: 'Search routes and schedules when the search service is connected.' },
  { icon: '▣', title: 'Your bookings', text: 'Your booking history will appear here as booking APIs are added.' },
  { icon: '◈', title: 'Passenger profile', text: 'Save traveller details for faster reservations in a future release.' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Traveller'

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } finally {
      logout()
      navigate('/login', { replace: true })
    }
  }

  return <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1a4c59] text-sm font-black text-white"><TrainFront className="h-5 w-5" /></span><div><p className="font-black tracking-tight">RailBook</p><p className="text-xs text-slate-400">IRCTC System</p></div></div>
        <div className="flex items-center gap-3"><button onClick={() => navigate('/profile')} className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-[#fff8e8] hover:text-[#d4621a]">Profile</button><button onClick={handleLogout} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50">Sign out</button></div>
      </div>
    </nav>
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:py-14">
      <section className="relative overflow-hidden brand-dark rounded-3xl px-6 py-10 text-white shadow-xl sm:px-10 lg:px-14 lg:py-14">
        <img src={railwayHero} alt="Train at an Indian railway platform" className="absolute inset-0 h-full w-full object-cover opacity-25" onError={(event) => { event.currentTarget.style.display = 'none' }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a4c59] via-[#1a4c59]/90 to-[#1a4c59]/35" />
        <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#FF8C52]/30 blur-3xl" />
        <div className="relative max-w-2xl"><p className="text-sm font-bold uppercase tracking-[0.25em] text-[#FFF0C5]">Your travel dashboard</p><h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Good to see you, {fullName.split(' ')[0]}.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">Your account is ready. We are building the tools that will make planning your next railway journey feel effortless.</p></div>
      </section>
      <section className="mt-8 grid gap-5 md:grid-cols-3">
        {upcoming.map((item) => <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff0c5] text-xl font-bold text-[#d4621a]">{item.icon}</span><h2 className="mt-5 text-lg font-bold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p><span className="mt-5 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">Coming soon</span></article>)}
      </section>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-wrap items-start justify-between gap-5"><div><p className="brand-coral-text text-sm font-bold uppercase tracking-widest">Account snapshot</p><h2 className="mt-2 text-2xl font-black">Your verified details</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">Signed in</span></div><dl className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3"><div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Name</dt><dd className="mt-2 font-semibold">{fullName}</dd></div><div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</dt><dd className="mt-2 break-all font-semibold">{user?.email || 'Not provided'}</dd></div><div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Verification</dt><dd className="mt-2 font-semibold">{user?.emailVerified ? 'Email verified' : 'Not verified'}</dd></div></dl></section>
    </div>
  </main>
}
