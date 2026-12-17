import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { clearGuest, createGuest, readGuest } from '../services/guestSession.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isGuest, setIsGuest] = useState(false)

  useEffect(() => {
    // Verificar si hay una sesión de invitado guardada
    const guest = readGuest()
    if (guest) {
      setUser(guest)
      setIsGuest(true)
      setLoading(false)
      return
    }

    // Carga la sesión inicial de Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) {
        setUser(session.user)
        setIsGuest(false)
      }
      setLoading(false)
    })

    // Escucha cambios de sesión (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        if (session?.user) {
          setUser(session.user)
          setIsGuest(false)
        } else if (!readGuest()) {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signInAsGuest = () => {
    const guestUser = createGuest()
    setUser(guestUser)
    setIsGuest(true)
    return { data: guestUser, error: null }
  }

  const signIn = async (email, password) => {
    clearGuest()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    return { data, error }
  }

  const signUp = async (email, password, username) => {
    clearGuest()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username }
      }
    })
    return { data, error }
  }

  const signInWithGoogle = async () => {
    clearGuest()
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    })
    return { data, error }
  }

  const signOut = async () => {
    clearGuest()
    setIsGuest(false)
    const { error } = await supabase.auth.signOut()
    setUser(null)
    return { error }
  }

  const value = {
    user,
    session,
    loading,
    isGuest,
    signIn,
    signUp,
    signInWithGoogle,
    signInAsGuest,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }
  return context
}
