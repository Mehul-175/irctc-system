
import AppRouter from './router'
import { useEffect } from 'react'
import { useAuthStore } from './store/auth.store'

function App() {
  const fetchProfile = useAuthStore((state) => state.fetchProfile)

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return <AppRouter />
}

export default App
