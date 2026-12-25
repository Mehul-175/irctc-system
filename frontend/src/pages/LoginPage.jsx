import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import GoogleSignInButton from '../components/auth/GoogleSignInButton'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import { authApi } from '../api/auth.api'
import { useAuthStore } from '../store/auth.store'
import { ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const setUser = useAuthStore((state) => state.setUser)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(location.state?.message || '')

  useEffect(() => {
    if (location.state?.message) window.history.replaceState({}, document.title, location.pathname)
  }, [location.pathname, location.state])

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!form.email || !form.password) return setError('Enter your email and password.')
    setIsLoading(true)
    try {
      const response = await authApi.login(form.email, form.password)
      setUser(response.user)
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleCredential = useCallback(async (credential) => {
    setError('')
    setSuccess('')
    setIsLoading(true)
    try {
      const response = await authApi.googleAuth(credential)
      setUser(response.user)
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }, [navigate, setUser])

  if (isAuthenticated) {
    navigate('/', { replace: true })
    return null
  }

  return <AuthLayout eyebrow="Welcome back" title="Sign in to RailBook" description="Access your account and keep your next journey moving." footer={<>New to RailBook? <Link className="brand-coral-text font-bold hover:underline" to="/register">Create an account <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></Link></>}>
    <div className="space-y-5">
      {success && <Notice type="success">{success}</Notice>}
      {error && <Notice>{error}</Notice>}
      <form onSubmit={handleLogin} className="space-y-4" noValidate>
        <Field label="Email address" name="email" type="email" value={form.email} onChange={update} autoComplete="email" placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" value={form.password} onChange={update} autoComplete="current-password" placeholder="Your password" />
        <Button type="submit" loading={isLoading} className="w-full">Sign in</Button>
      </form>
      <div className="relative py-1"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Or continue with</span></div></div>
      <GoogleSignInButton onCredential={handleGoogleCredential} disabled={isLoading} />
      <p className="text-center text-xs leading-5 text-slate-400">By continuing, you agree to use this service responsibly.</p>
    </div>
  </AuthLayout>
}
