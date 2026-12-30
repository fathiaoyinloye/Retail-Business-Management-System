import { useState, useEffect } from 'react'
import { fetchSession } from '../features/identity/api'

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [user, setUser] = useState<any>(null)
  const [role, setRole] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check session via cookies-based auth (401 throws -> caught below)
        const response = await fetchSession()
        setIsAuthenticated(response.authenticated || false)
        if (response.user) {
          setUser(response.user)
          setRole(response.user.role || '')
        }
      } catch (err) {
        // Session may have expired; clear state
        setIsAuthenticated(false)
        setUser(null)
        setRole('')
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  return { isAuthenticated, user, role, loading }
}
