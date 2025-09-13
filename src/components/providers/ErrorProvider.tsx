'use client'

/**
 * Global Error Provider
 * 
 * Features:
 * - Global error handling
 * - Error reporting
 * - Recovery mechanisms
 * - User-friendly error messages
 * - Development vs production error handling
 */

import React, { createContext, useContext, useCallback, useEffect, ReactNode } from 'react'
import { useErrors } from '@/store/useStore'

interface ErrorContextType {
  reportError: (error: Error, context?: string) => void
  clearErrors: () => void
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined)

interface ErrorProviderProps {
  children: ReactNode
}

export const ErrorProvider = ({ children }: ErrorProviderProps) => {
  const { addError, clearErrors } = useErrors()

  const reportError = useCallback((error: Error, context?: string) => {
    // Log error for debugging
    console.error('Error reported:', error, { context })

    // Add user-friendly error message
    const userMessage = getUserFriendlyMessage(error)
    
    addError({
      message: userMessage,
      type: 'error',
      context: context || 'unknown'
    })

    // In production, you might want to send errors to a logging service
    if (process.env.NODE_ENV === 'production') {
      // Example: sendToLoggingService(error, context)
    }
  }, [addError])

  // Global error handler for unhandled promise rejections
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason)
      reportError(new Error(event.reason), 'unhandled-promise')
    }

    const handleError = (event: ErrorEvent) => {
      console.error('Global error:', event.error)
      reportError(event.error, 'global-error')
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [reportError])

  const value = {
    reportError,
    clearErrors
  }

  return (
    <ErrorContext.Provider value={value}>
      {children}
    </ErrorContext.Provider>
  )
}

export const useErrorHandler = () => {
  const context = useContext(ErrorContext)
  if (context === undefined) {
    throw new Error('useErrorHandler must be used within an ErrorProvider')
  }
  return context
}

// Helper function to convert technical errors to user-friendly messages
function getUserFriendlyMessage(error: Error): string {
  const message = error.message.toLowerCase()

  // Network errors
  if (message.includes('fetch') || message.includes('network')) {
    return 'مشكلة في الاتصال بالإنترنت. يرجى التحقق من اتصالك والمحاولة مرة أخرى.'
  }

  // Authentication errors
  if (message.includes('unauthorized') || message.includes('401')) {
    return 'انتهت صلاحية جلستك. يرجى تسجيل الدخول مرة أخرى.'
  }

  // Permission errors
  if (message.includes('forbidden') || message.includes('403')) {
    return 'ليس لديك صلاحية للوصول إلى هذا المحتوى.'
  }

  // Not found errors
  if (message.includes('not found') || message.includes('404')) {
    return 'المحتوى المطلوب غير موجود.'
  }

  // Server errors
  if (message.includes('500') || message.includes('server')) {
    return 'مشكلة في الخادم. يرجى المحاولة لاحقاً.'
  }

  // Validation errors
  if (message.includes('validation') || message.includes('invalid')) {
    return 'البيانات المدخلة غير صحيحة. يرجى التحقق والمحاولة مرة أخرى.'
  }

  // Timeout errors
  if (message.includes('timeout')) {
    return 'انتهت مهلة الطلب. يرجى المحاولة مرة أخرى.'
  }

  // Generic fallback
  return 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى أو الاتصال بالدعم الفني.'
}

export default ErrorProvider