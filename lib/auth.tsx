"use client"
import { createContext, useContext, useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "./supabase"
import { useRouter, usePathname } from "next/navigation"
import type { AuthContextType, AuthProfile } from "./types"
import CenteredSpin from "../app/component/CenteredSpin"

const REMEMBER_KEY = "remember-me"
const TAB_ALIVE_KEY = "tab-alive"
const PROFILE_CACHE_KEY = "auth-profile"

// Fix 1 — defined once, outside any component
const ADMIN_ONLY_ROUTES = [
  '/dashboard/jobs/new',
  '/dashboard/jobs/edit',
  '/dashboard/registrations',
]

// Fix 2 — profile cache helpers
const saveProfileCache = (profile: AuthProfile) => {
  localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile))
}

const loadProfileCache = (): AuthProfile | null => {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const clearProfileCache = () => {
  localStorage.removeItem(PROFILE_CACHE_KEY)
}

const getCurrentUser = async (userId: string): Promise<AuthProfile | null> => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single()
  if (error) throw error
  return data as AuthProfile | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<AuthProfile | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const loadProfile = async (userId: string) => {
    const cached = loadProfileCache()
    if (cached && cached.id === userId) {
      setProfile(cached)
      setRole(cached.role ?? null)
    }

    try {
      const data = await getCurrentUser(userId)
      if (data) {
        setProfile(data)
        setRole(data.role ?? null)
        saveProfileCache(data)
      }
    } catch {

      if (!cached) {
        setProfile(null)
        setRole(null)
      }
    }
  }

  const clearAuth = () => {
    setSession(null)
    setProfile(null)
    setRole(null)
    clearProfileCache() 
  }

  useEffect(() => {
    const checkSession = async () => {
      setIsLoading(true)

      const remember = localStorage.getItem(REMEMBER_KEY) === "true"
      const tabAlive = sessionStorage.getItem(TAB_ALIVE_KEY) === "true"
      const isRecoveryUrl = window.location.hash.includes("type=recovery")

      if (!remember && !tabAlive && !isRecoveryUrl) {
        await supabase.auth.signOut()
        clearAuth()
        setIsLoading(false)
        return
      }

      sessionStorage.setItem(TAB_ALIVE_KEY, "true")

      try {
        const { data } = await supabase.auth.getSession()
        const s = data.session ?? null
        setSession(s)
        if (s?.user) await loadProfile(s.user.id)
        else clearAuth()
      } catch {
        clearAuth()
      } finally {
        setIsLoading(false)
      }
    }

    checkSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "TOKEN_REFRESHED") return
      setSession(s)
      if (s?.user) loadProfile(s.user.id)
      else clearAuth()
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string, remember: boolean) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (!error && data.session) {
      localStorage.setItem(REMEMBER_KEY, String(remember))
      sessionStorage.setItem(TAB_ALIVE_KEY, "true")
      if (remember) {
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        })
      }
      setSession(data.session)
      await loadProfile(data.session.user.id)
      router.push("/dashboard")
    }
    return { error }
  }

  const signOut = async () => {
    localStorage.removeItem(REMEMBER_KEY)
    sessionStorage.removeItem(TAB_ALIVE_KEY)
    await supabase.auth.signOut()
    clearAuth()
    router.push("/login")
  }

  const forgotPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login/resetpassword`,
    })
    return { error }
  }

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    return { error }
  }

  const sendOtp = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({ email })
    return { error }
  }

  const verifyOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" })
    if (!error) await supabase.auth.signOut()
    return { error }
  }

  const signInWithGoogle = async () => {
    try {
      localStorage.setItem(REMEMBER_KEY, "true")
      sessionStorage.setItem(TAB_ALIVE_KEY, "true")
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/dashboard` },
      })
      if (error) throw error
    } catch (error: any) {
      console.error("Google login error:", error.message)
      router.push("/login")
    }
  }

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      session,
      profile,
      role,
      isLoading,
      isAuthenticated: !!session?.user,
      signIn, signUp, signOut,
      forgotPassword, updatePassword,
      sendOtp, verifyOtp, signInWithGoogle,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, isLoading, role } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [isRecovery, setIsRecovery] = useState(false)

  const isAdminRoute = ADMIN_ONLY_ROUTES.some(r => pathname.startsWith(r))

  const isPublicRoute =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/signup/verify" ||
    pathname === "/login/forgetpassword" ||
    pathname === "/login/resetpassword"

  const isResetPage = pathname === "/login/resetpassword"

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setIsRecovery(true)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (isLoading) return
    if (!session && !isPublicRoute) router.push("/login")
    if (session && isPublicRoute && !isResetPage) router.replace("/dashboard")
    if (session && role && role !== 'admin' && isAdminRoute) router.push('/dashboard')
  }, [session, isLoading, role, router, pathname, isRecovery, isAdminRoute])

  if (isLoading) return <CenteredSpin />
  if (!session && !isPublicRoute) return <CenteredSpin />
  if (session && isPublicRoute && !isResetPage) return <CenteredSpin />
  if (isAdminRoute && role && role !== 'admin') return <CenteredSpin />

  return <>{children}</>
}