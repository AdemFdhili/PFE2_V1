"use client"
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const { session, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      if (session) {
        router.push('/dashboard/home')
      } else {
        router.push('/login')
      }
    }
  }, [session, isLoading])

  return null
}