import { supabase } from './client'
import type { User, Session, AuthError } from '@supabase/supabase-js'

export interface AuthResponse {
  user: User | null
  session: Session | null
  error: AuthError | null
}

export interface SignUpData {
  email: string
  password: string
  fullName: string
  phone: string
  address: string
}

export interface SignInData {
  email: string
  password: string
}

/**
 * تسجيل مستخدم جديد
 */
export async function signUp(data: SignUpData): Promise<AuthResponse> {
  try {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
          phone: data.phone,
          address: data.address
        }
      }
    })

    if (error) {
      return { user: null, session: null, error }
    }

    // إضافة بيانات المستخدم إلى جدول المستخدمين
    if (authData.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: data.email,
          full_name: data.fullName,
          phone: data.phone,
          address: data.address
        })

      if (profileError) {
        console.error('Error creating user profile:', profileError)
      }
    }

    return {
      user: authData.user,
      session: authData.session,
      error: null
    }
  } catch (error) {
    return {
      user: null,
      session: null,
      error: error as AuthError
    }
  }
}

/**
 * تسجيل دخول المستخدم
 */
export async function signIn(data: SignInData): Promise<AuthResponse> {
  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password
    })

    return {
      user: authData.user,
      session: authData.session,
      error
    }
  } catch (error) {
    return {
      user: null,
      session: null,
      error: error as AuthError
    }
  }
}

/**
 * تسجيل خروج المستخدم
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.signOut()
    return { error }
  } catch (error) {
    return { error: error as AuthError }
  }
}

/**
 * الحصول على المستخدم الحالي
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

/**
 * الحصول على الجلسة الحالية
 */
export async function getCurrentSession(): Promise<Session | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    return session
  } catch (error) {
    console.error('Error getting current session:', error)
    return null
  }
}

/**
 * إعادة تعيين كلمة المرور
 */
export async function resetPassword(email: string): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })
    return { error }
  } catch (error) {
    return { error: error as AuthError }
  }
}

/**
 * تحديث كلمة المرور
 */
export async function updatePassword(newPassword: string): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    return { error }
  } catch (error) {
    return { error: error as AuthError }
  }
}

/**
 * مراقبة تغييرات حالة المصادقة
 */
export function onAuthStateChange(callback: (event: string, session: Session | null) => void) {
  return supabase.auth.onAuthStateChange(callback)
}