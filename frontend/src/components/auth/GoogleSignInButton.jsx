import { useEffect, useRef, useState } from 'react'

const GOOGLE_SCRIPT_ID = 'google-identity-services'
const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client'

export default function GoogleSignInButton({ onCredential, disabled = false }) {
  const buttonRef = useRef(null)
  const [scriptReady, setScriptReady] = useState(false)
  const [scriptError, setScriptError] = useState('')

  useEffect(() => {
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
      setScriptError('VITE_GOOGLE_CLIENT_ID is not configured.')
      return undefined
    }

    const existingScript = document.getElementById(GOOGLE_SCRIPT_ID)
    if (existingScript) {
      if (window.google?.accounts?.id) setScriptReady(true)
      else existingScript.addEventListener('load', () => setScriptReady(true), { once: true })
      return undefined
    }

    const script = document.createElement('script')
    script.id = GOOGLE_SCRIPT_ID
    script.src = GOOGLE_SCRIPT_URL
    script.async = true
    script.defer = true
    script.onload = () => setScriptReady(true)
    script.onerror = () => setScriptError('Unable to load Google Sign-In. Check your network connection.')
    document.head.appendChild(script)

    return undefined
  }, [])

  useEffect(() => {
    if (!scriptReady || !buttonRef.current || !window.google?.accounts?.id) return

    const google = window.google.accounts.id
    google.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: ({ credential }) => onCredential(credential),
    })
    buttonRef.current.replaceChildren()
    google.renderButton(buttonRef.current, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      width: 320,
    })
  }, [onCredential, scriptReady])

  return (
    <div className="flex min-h-10 flex-col items-center gap-2">
      <div ref={buttonRef} className={disabled ? 'pointer-events-none opacity-50' : ''} />
      {scriptError && <p className="text-center text-sm text-red-600">{scriptError}</p>}
    </div>
  )
}
