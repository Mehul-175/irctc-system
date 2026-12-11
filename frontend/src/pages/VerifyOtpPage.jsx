import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import { authApi } from '../api/auth.api'

export default function VerifyOtpPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  if (!email) return <AuthLayout eyebrow="Verification" title="Start again" description="Your registration session is no longer available."><Link className="font-bold text-blue-600" to="/register">Return to registration</Link></AuthLayout>

  const submit = async (event) => {
    event.preventDefault()
    if (!/^\d{4,8}$/.test(otp)) return setError('Enter the verification code from your email.')
    setError('')
    setIsLoading(true)
    try {
      await authApi.verifyOtp(otp)
      navigate('/login', { replace: true, state: { message: 'Email verified. You can now sign in.' } })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  return <AuthLayout eyebrow="Verify your email" title="One last step" description={<>We sent a verification code to <strong className="text-slate-700">{email}</strong>.</>} footer={<>Entered the wrong email? <Link className="font-bold text-blue-600" to="/register">Register again</Link></>}>
    {error && <Notice>{error}</Notice>}
    <form onSubmit={submit} className="mt-5 space-y-5">
      <Field label="Verification code" name="otp" inputMode="numeric" maxLength={8} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} placeholder="Enter your code" autoComplete="one-time-code" />
      <Button type="submit" loading={isLoading} className="w-full">Verify email</Button>
    </form>
  </AuthLayout>
}
