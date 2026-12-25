import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import { authApi } from '../api/auth.api'
import { ArrowRight } from 'lucide-react'

const initialForm = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' }

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.firstName.trim()) nextErrors.firstName = 'Enter your first name.'
    if (!form.lastName.trim()) nextErrors.lastName = 'Enter your last name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    setRequestError('')
    if (Object.keys(nextErrors).length) return

    setIsLoading(true)
    try {
      const response = await authApi.sendOtp(form)
      navigate('/register/verify', { state: { email: form.email, message: response.message } })
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout eyebrow="Create your account" title="Start your journey" description="Register with your email and confirm it with a one-time password." footer={<>Already registered? <Link className="brand-coral-text font-bold hover:underline" to="/login">Sign in <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></Link></>}>
      {requestError && <Notice>{requestError}</Notice>}
      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" name="firstName" value={form.firstName} onChange={update} error={errors.firstName} autoComplete="given-name" />
          <Field label="Last name" name="lastName" value={form.lastName} onChange={update} error={errors.lastName} autoComplete="family-name" />
        </div>
        <Field label="Email address" name="email" type="email" value={form.email} onChange={update} error={errors.email} autoComplete="email" />
        <Field label="Password" name="password" type="password" value={form.password} onChange={update} error={errors.password} hint="At least 8 characters" autoComplete="new-password" />
        <Field label="Confirm password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={update} error={errors.confirmPassword} autoComplete="new-password" />
        <Button type="submit" loading={isLoading} className="mt-2 w-full">Send verification code</Button>
      </form>
    </AuthLayout>
  )
}
