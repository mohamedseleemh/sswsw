"use client"

import React, { Component, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: React.ErrorInfo
}

/**
 * مكون حدود الأخطاء - يلتقط الأخطاء في مكونات React ويعرض واجهة بديلة
 * 
 * الميزات:
 * - التقاط الأخطاء في مكونات React
 * - عرض واجهة مستخدم بديلة عند حدوث خطأ
 * - إمكانية إعادة المحاولة
 * - تسجيل الأخطاء للمراقبة
 * - تصميم متجاوب وجذاب
 */
class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    // تحديث الحالة لعرض واجهة الخطأ
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // تسجيل الخطأ للمراقبة
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    this.setState({
      error,
      errorInfo
    })

    // يمكن إضافة خدمة تسجيل الأخطاء هنا
    // logErrorToService(error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      // عرض واجهة الخطأ المخصصة
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
            {/* أيقونة التحذير */}
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-red-600 dark:text-red-400" />
            </div>

            {/* عنوان الخطأ */}
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              عذراً، حدث خطأ غير متوقع
            </h1>

            {/* وصف الخطأ */}
            <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
              نعتذر عن هذا الإزعاج. حدث خطأ تقني غير متوقع. يرجى المحاولة مرة أخرى أو العودة للصفحة الرئيسية.
            </p>

            {/* تفاصيل الخطأ في وضع التطوير */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  تفاصيل الخطأ (وضع التطوير):
                </h3>
                <pre className="text-xs text-red-600 dark:text-red-400 overflow-auto max-h-32">
                  {this.state.error.toString()}
                </pre>
              </div>
            )}

            {/* أزرار الإجراءات */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={this.handleRetry}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                إعادة المحاولة
              </Button>
              
              <Button
                onClick={this.handleGoHome}
                variant="outline"
                className="flex-1"
              >
                <Home className="w-4 h-4 mr-2" />
                الصفحة الرئيسية
              </Button>
            </div>

            {/* معلومات إضافية */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                إذا استمر هذا الخطأ، يرجى التواصل مع فريق الدعم
              </p>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary