import { Link } from 'react-router-dom'
import { TrainFront } from 'lucide-react'

export default function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="relative flex min-h-screen overflow-hidden brand-dark text-white">
      <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#359FA0]/30 blur-3xl" />
      <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-[#FF8C52]/20 blur-3xl" />
      <div className="relative mx-auto grid min-h-screen w-full max-w-7xl lg:grid-cols-[1fr_0.9fr]">
        <section className="hidden flex-col justify-between p-10 lg:flex xl:p-16">
          <Link to="/login" className="flex items-center gap-3 text-lg font-bold tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ff8c52] text-sm shadow-lg shadow-[#ff8c52]/30"><TrainFront className="h-5 w-5" /></span>
            RailBook
          </Link>
          <div className="max-w-lg">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.3em] text-[#FFF0C5]">Travel with confidence</p>
            <h2 className="text-5xl font-black leading-[1.08] tracking-tight xl:text-6xl">Your journey starts with a better plan.</h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-slate-300">A calm, simple home for your railway travel. Secure access today, with booking tools ready to grow alongside your network.</p>
          </div>
          <p className="text-sm text-slate-500">IRCTC System · Built for the journey ahead</p>
        </section>

        <section className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-slate-900 shadow-2xl shadow-black/20 sm:p-9">
            <div className="mb-8 lg:hidden">
              <Link to="/login" className="flex items-center gap-3 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#FF8C52] text-xs text-white">RB</span>RailBook</Link>
            </div>
            <p className="brand-coral-text text-sm font-bold uppercase tracking-[0.2em]">{eyebrow}</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">{title}</h1>
            <p className="mt-3 leading-6 text-slate-500">{description}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">{footer}</div>}
          </div>
        </section>
      </div>
    </main>
  )
}
