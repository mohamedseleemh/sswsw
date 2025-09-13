'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, Session } from '@supabase/supabase-js'
import {
  getCurrentUser,
  getCurrentSession,
  onAuthStateChange,
  signIn,
  signUp,
  signOut,
  type SignInData,
  type SignUpData,
  type AuthResponse
} from '@/services/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signIn: (data: SignInData) => Promise<AuthResponse>
  signUp: (data: SignUpData) => Promise<AuthResponse>
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

/**
 * مزود السياق للمصادقة
 * يدير حالة المستخدم والجلسة عبر التطبيق
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // الحصول على الجلسة الحالية عند تحميل التطبيق
    const initializeAuth = async () => {
      try {
        const currentSession = await getCurrentSession()
        const currentUser = await getCurrentUser()
        
        setSession(currentSession)
        setUser(currentUser)
      } catch (error) {
        console.error('Error initializing auth:', error)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()

    // مراقبة تغييرات حالة المصادقة
    const { data: { subscription } } = onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session)
      
      setSession(session)
      setUser(session?.user ?? null)
      
      if (event === 'SIGNED_OUT') {
        setUser(null)
        setSession(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  /**
   * تسجيل دخول المستخدم
   */
  const handleSignIn = async (data: SignInData): Promise<AuthResponse> => {
    try {
      const response = await signIn(data)
      
      if (response.user && response.session) {
        setUser(response.user)
        setSession(response.session)
      }
      
      return response
    } catch (error) {
      console.error('Sign in error:', error)
      return {
        user: null,
        session: null,
        error: error as any
      }
    }
  }

  /**
   * تسجيل مستخدم جديد
   */
  const handleSignUp = async (data: SignUpData): Promise<AuthResponse> => {
    try {
      const response = await signUp(data)
      
      if (response.user && response.session) {
        setUser(response.user)
        setSession(response.session)
      }
      
      return response
    } catch (error) {
      console.error('Sign up error:', error)
      return {
        user: null,
        session: null,
        error: error as any
      }
    }
  }

  /**
   * تسجيل خروج المستخدم
   */
  const handleSignOut = async (): Promise<void> => {
    try {
      await signOut()
      setUser(null)
      setSession(null)
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  /**
   * تحديث بيانات المستخدم
   */
  const refreshUser = async (): Promise<void> => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
    } catch (error) {
      console.error('Error refreshing user:', error)
    }
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    refreshUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook لاستخدام سياق المصادقة
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}

/**
 * Hook للتحقق من حالة المصادقة
 */
export function useAuthStatus() {
  const { user, loading } = useAuth()
  
  return {
    isAuthenticated: !!user,
    isLoading: loading,
    user
  }
}

export default AuthContext