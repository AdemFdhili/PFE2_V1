import type { Session, User } from "@supabase/supabase-js"

export interface AuthProfile {
  id: string
  role?: string | null
}

export type AuthContextType = {
  user: User | null
  session: Session | null
  profile: AuthProfile | null
  isLoading: boolean
  role: string | null
  isAuthenticated: boolean
  signIn: (email: string, password: string, remember: boolean) => Promise<{ error: any }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: any; data: any }>
  signOut: () => Promise<void>
  forgotPassword: (email: string) => Promise<{ error: any }>
  updatePassword: (password: string) => Promise<{ error: any }>
  verifyOtp: (email: string, token: string) => Promise<{ error: any }>
  sendOtp: (email: string) => Promise<{ error: any }>
  signInWithGoogle: () => Promise<void>
}