import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { authApi } from '../../api/auth.api'
import { useAuthStore } from '../../store/auth.store'
import railbookMark from '../../assets/railbook-mark.png'

const links = [
  { to: '/admin', label: 'Overview', end: true, glyph: '◫' },
  { to: '/admin/stations', label: 'Stations', glyph: '⌖' },
  { to: '/admin/trains', label: 'Trains & routes', glyph: '↝' },
  { to: '/admin/schedules', label: 'Schedules', glyph: '▦' },
]

export default function AdminLayout() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  const signOut = async () => {
    try { await authApi.logout() } finally {
      logout()
      navigate('/login', { replace: true })
    }
  }

  return <div className="min-h-screen bg-[#f7f8f6] text-[#1d2928] lg:flex">
    <aside className="brand-dark flex w-full shrink-0 flex-col text-white lg:sticky lg:top-0 lg:h-screen lg:w-[264px]">
      <div className="flex items-center gap-3 px-6 py-6"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ff8c52] font-black"><img src={railbookMark} alt="" className="h-6 w-6" onError={(event) => { event.currentTarget.style.display = 'none' }} /><span className="sr-only">RailBook</span></span><div><p className="font-black tracking-tight">RailBook</p><p className="text-[11px] uppercase tracking-[0.15em] text-white/55">Operations</p></div></div>
      <div className="mx-5 hidden border-t border-white/10 lg:block" />
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:px-4 lg:py-6">
        {links.map((link) => <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-white text-[#1a4c59] shadow-sm' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}><span className="w-5 text-center text-lg">{link.glyph}</span>{link.label}</NavLink>)}
      </nav>
      <div className="hidden border-t border-white/10 p-4 lg:block"><div className="mb-3 truncate px-2 text-xs text-white/60">{user?.email || 'Administrator'}</div><button onClick={signOut} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">Sign out</button></div>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white px-5 sm:px-8"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d4621a]">RailBook control room</p><p className="mt-0.5 text-sm text-slate-500">Network operations</p></div><div className="flex items-center gap-3"><span className="hidden text-right sm:block"><span className="block text-sm font-bold">{user?.firstName || 'Administrator'}</span><span className="block text-xs text-slate-400">Admin workspace</span></span><span className="grid h-10 w-10 place-items-center rounded-full bg-[#fff0c5] font-black text-[#1a4c59]">{(user?.firstName || 'A').slice(0, 1).toUpperCase()}</span></div></header>
      <main className="mx-auto max-w-[1440px] p-5 sm:p-8 xl:p-10"><Outlet /></main>
    </div>
  </div>
}
