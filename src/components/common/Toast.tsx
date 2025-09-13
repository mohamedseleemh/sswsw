'use client'

/**
 * Toast Component
 * 
 * Features:
 * - Multiple toast types (success, error, warning, info)
 * - Auto-dismiss functionality
 * - Smooth animations
 * - Responsive design
 * - RTL support
 * - Accessibility features
 */

import React, { useEffect, memo } from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { useErrors } from '@/store/useStore'

interface ToastProps {
  id: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  onClose: (id: string) => void
}

const Toast = memo(({ id, message, type, duration = 5000, onClose }: ToastProps) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id)
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [id, duration, onClose])

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />
      default:
        return <Info className="w-5 h-5 text-blue-500" />
    }
  }

  const getBackgroundColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
      case 'error':
        return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800'
      case 'info':
        return 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
      default:
        return 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
    }
  }

  return (
    <div
      className={`
        ${getBackgroundColor()}
        border rounded-lg p-4 mb-3 shadow-lg
        transform transition-all duration-300 ease-in-out
        animate-in slide-in-from-right-full
        max-w-sm w-full
        rtl:slide-in-from-left-full
      `}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          {getIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {message}
          </p>
        </div>
        
        <button
          onClick={() => onClose(id)}
          className="
            flex-shrink-0 p-1 rounded-md
            text-gray-400 hover:text-gray-600
            dark:text-gray-500 dark:hover:text-gray-300
            transition-colors duration-200
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
          "
          aria-label="إغلاق الإشعار"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
})

Toast.displayName = 'Toast'

// Toast Container Component
const ToastContainer = memo(() => {
  const { errors, removeError } = useErrors()

  if (errors.length === 0) {
    return null
  }

  return (
    <div className="
      fixed top-4 right-4 z-50
      rtl:right-auto rtl:left-4
      max-h-screen overflow-y-auto
      pointer-events-none
    ">
      <div className="space-y-2 pointer-events-auto">
        {errors.map((error) => (
          <Toast
            key={error.id}
            id={error.id}
            message={error.message}
            type={error.type}
            onClose={removeError}
          />
        ))}
      </div>
    </div>
  )
})

ToastContainer.displayName = 'ToastContainer'

// Hook for easy toast usage
export const useToast = () => {
  const { addError } = useErrors()

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', context?: string) => {
    addError({ message, type, context })
  }

  const showSuccess = (message: string, context?: string) => {
    showToast(message, 'success', context)
  }

  const showError = (message: string, context?: string) => {
    showToast(message, 'error', context)
  }

  const showWarning = (message: string, context?: string) => {
    showToast(message, 'warning', context)
  }

  const showInfo = (message: string, context?: string) => {
    showToast(message, 'info', context)
  }

  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}

export { Toast, ToastContainer }
export default ToastContainer