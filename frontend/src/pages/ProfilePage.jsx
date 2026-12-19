import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth.api'
import { userApi } from '../api/user.api'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import { useAuthStore } from '../store/auth.store'

export default function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const logout = useAuthStore((state) => state.logout)
  const [form, setForm] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '' })
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const saveProfile = async (event) => {
    event.preventDefault()
    setStatus({ type: '', message: '' })
    setIsSaving(true)
    try {
      const response = await userApi.updateProfile(form)
      setUser(response.user || { ...user, ...form })
      setStatus({ type: 'success', message: response.message || 'Profile updated successfully.' })
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setIsSaving(false)
    }
  }

  const deleteProfile = async () => {
    if (!window.confirm('Delete your account permanently? This action cannot be undone.')) return
    setIsDeleting(true)
    try {
      await userApi.deleteProfile()
      logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
      setIsDeleting(false)
    }
  }

  const signOut = async () => {
    try {
      await authApi.logout()
    } finally {
      logout()
      navigate('/login', { replace: true })
    }
  }

  return <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
    <nav className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-8"><button onClick={() => navigate('/')} className="flex items-center gap-3 font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1a4c59] text-sm text-white">RB</span>RailBook</button><button onClick={signOut} className="text-sm font-bold text-slate-500 hover:text-[#d4621a]">Sign out</button></div></nav>
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8"><button onClick={() => navigate('/')} className="mb-6 text-sm font-bold text-[#d4621a]">← Back to dashboard</button><div className="grid gap-6 lg:grid-cols-[0.65fr_1fr]">
      <section className="rounded-3xl bg-[#1a4c59] p-7 text-white shadow-xl sm:p-9"><p className="text-sm font-bold uppercase tracking-[0.22em] text-[#fff0c5]">Account settings</p><h1 className="mt-4 text-4xl font-black tracking-tight">Your profile</h1><p className="mt-4 leading-7 text-slate-300">Keep your traveller details up to date for a smoother journey later.</p><div className="mt-10 border-t border-white/15 pt-6"><p className="text-xs uppercase tracking-widest text-slate-400">Account email</p><p className="mt-2 break-all font-semibold">{user?.email}</p></div></section>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9"><h2 className="text-2xl font-black">Personal details</h2><p className="mt-2 text-sm text-slate-500">Update the information associated with your account.</p>{status.message && <div className="mt-5"><Notice type={status.type === 'success' ? 'success' : 'error'}>{status.message}</Notice></div>}<form onSubmit={saveProfile} className="mt-6 space-y-5"><div className="grid gap-5 sm:grid-cols-2"><Field label="First name" name="firstName" value={form.firstName} onChange={update} required /><Field label="Last name" name="lastName" value={form.lastName} onChange={update} required /></div><div className="flex justify-end"><Button type="submit" loading={isSaving}>Save changes</Button></div></form><div className="mt-10 border-t border-slate-100 pt-7"><h3 className="font-bold text-red-700">Danger zone</h3><p className="mt-2 text-sm leading-6 text-slate-500">Deleting your account removes your profile and cannot be reversed.</p><button onClick={deleteProfile} disabled={isDeleting} className="mt-4 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50">{isDeleting ? 'Deleting…' : 'Delete account'}</button></div></section>
    </div></div>
  </main>
}
