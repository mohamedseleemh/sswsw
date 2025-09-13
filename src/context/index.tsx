'use client'

import React, { ReactNode } from 'react'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './AuthContext'
import { CartProvider } from './CartContext'
import { AppProvider } from './AppContext'

// تصدير جميع السياقات والـ hooks
export { AuthProvider, useAuth, useAuthStatus } from './AuthContext'
export { CartProvider, useCart, type CartItem } from './CartContext'
export { AppProvider, useApp } from './AppContext'

interface ProvidersProps {
  children: ReactNode
}

/**
 * مزود شامل لجميع السياقات
 * يجمع جميع مزودي السياق في مكون واحد
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <AppProvider>
      <AuthProvider>
        <CartProvider>
          {children}
          <Toaster
            position="top-center"
            reverseOrder={false}
            gutter={8}
            containerClassName=""
            containerStyle={{}}
            toastOptions={{
              // إعدادات افتراضية للإشعارات
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
                direction: 'rtl',
                fontFamily: 'Cairo, sans-serif'
              },
              // إعدادات الإشعارات الناجحة
              success: {
                duration: 3000,
                style: {
                  background: '#10b981',
                  color: '#fff'
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#10b981'
                }
              },
              // إعدادات إشعارات الخطأ
              error: {
                duration: 5000,
                style: {
                  background: '#ef4444',
                  color: '#fff'
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#ef4444'
                }
              },
              // إعدادات إشعارات التحميل
              loading: {
                style: {
                  background: '#3b82f6',
                  color: '#fff'
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#3b82f6'
                }
              }
            }}
          />
        </CartProvider>
      </AuthProvider>
    </AppProvider>
  )
}

export default Providers