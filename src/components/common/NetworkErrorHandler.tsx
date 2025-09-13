'use client';

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface NetworkErrorHandlerProps {
  children: React.ReactNode;
}

interface NetworkError {
  message: string;
  type: 'offline' | 'timeout' | 'server' | 'unknown';
  timestamp: Date;
}

/**
 * مكون معالجة أخطاء الشبكة والاتصال
 * 
 * الميزات:
 * - مراقبة حالة الاتصال بالإنترنت
 * - معالجة أخطاء الشبكة والخادم
 * - عرض رسائل خطأ مناسبة
 * - إعادة المحاولة التلقائية
 * - تسجيل الأخطاء للمراقبة
 */
const NetworkErrorHandler: React.FC<NetworkErrorHandlerProps> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [networkError, setNetworkError] = useState<NetworkError | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    // مراقبة حالة الاتصال
    const handleOnline = () => {
      setIsOnline(true);
      setNetworkError(null);
      console.log('Network: Back online');
    };

    const handleOffline = () => {
      setIsOnline(false);
      setNetworkError({
        message: 'لا يوجد اتصال بالإنترنت',
        type: 'offline',
        timestamp: new Date()
      });
      console.log('Network: Gone offline');
    };

    // إضافة مستمعي الأحداث
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // فحص الحالة الأولية
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // معالجة أخطاء الشبكة العامة
  const handleNetworkError = (error: any) => {
    let errorType: NetworkError['type'] = 'unknown';
    let message = 'حدث خطأ في الشبكة';

    if (!navigator.onLine) {
      errorType = 'offline';
      message = 'لا يوجد اتصال بالإنترنت';
    } else if (error.code === 'NETWORK_ERROR' || error.message?.includes('fetch')) {
      errorType = 'server';
      message = 'خطأ في الاتصال بالخادم';
    } else if (error.code === 'TIMEOUT_ERROR') {
      errorType = 'timeout';
      message = 'انتهت مهلة الاتصال';
    }

    setNetworkError({
      message,
      type: errorType,
      timestamp: new Date()
    });

    // تسجيل الخطأ
    console.error('Network Error:', {
      error,
      type: errorType,
      message,
      timestamp: new Date(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });
  };

  // إعادة المحاولة
  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);

    try {
      // محاولة ping بسيط للتحقق من الاتصال
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache'
      });

      if (response.ok) {
        setNetworkError(null);
        setRetryCount(0);
      } else {
        throw new Error('Server not responding');
      }
    } catch (error) {
      console.error('Retry failed:', error);
      // إعادة المحاولة التلقائية بعد تأخير
      if (retryCount < 3) {
        setTimeout(() => {
          handleRetry();
        }, Math.pow(2, retryCount) * 1000); // تأخير متزايد
      }
    } finally {
      setIsRetrying(false);
    }
  };

  // عرض واجهة الخطأ
  if (networkError && (!isOnline || networkError.type !== 'offline')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          {/* أيقونة الخطأ */}
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            {networkError.type === 'offline' ? (
              <WifiOff className="w-10 h-10 text-orange-600 dark:text-orange-400" />
            ) : (
              <AlertCircle className="w-10 h-10 text-orange-600 dark:text-orange-400" />
            )}
          </div>

          {/* عنوان الخطأ */}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {networkError.type === 'offline' ? 'لا يوجد اتصال بالإنترنت' : 'خطأ في الشبكة'}
          </h1>

          {/* وصف الخطأ */}
          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            {networkError.message}
          </p>

          {/* معلومات إضافية */}
          <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-300">حالة الاتصال:</span>
              <div className="flex items-center">
                {isOnline ? (
                  <>
                    <Wifi className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-green-600 dark:text-green-400">متصل</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 text-red-500 mr-1" />
                    <span className="text-red-600 dark:text-red-400">غير متصل</span>
                  </>
                )}
              </div>
            </div>
            {retryCount > 0 && (
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-600 dark:text-gray-300">محاولات الإعادة:</span>
                <span className="text-blue-600 dark:text-blue-400">{retryCount}/3</span>
              </div>
            )}
          </div>

          {/* زر إعادة المحاولة */}
          <Button
            onClick={handleRetry}
            disabled={isRetrying || retryCount >= 3}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50"
          >
            {isRetrying ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                جاري إعادة المحاولة...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                إعادة المحاولة
              </>
            )}
          </Button>

          {retryCount >= 3 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              تم الوصول للحد الأقصى من المحاولات. يرجى التحقق من اتصالك بالإنترنت.
            </p>
          )}
        </div>
      </div>
    );
  }

  // عرض شريط تنبيه بسيط عند عدم وجود اتصال
  if (!isOnline) {
    return (
      <div className="relative">
        <div className="bg-orange-500 text-white px-4 py-2 text-center text-sm font-medium">
          <div className="flex items-center justify-center">
            <WifiOff className="w-4 h-4 mr-2" />
            لا يوجد اتصال بالإنترنت - بعض الميزات قد لا تعمل بشكل صحيح
          </div>
        </div>
        {children}
      </div>
    );
  }

  return <>{children}</>;
};

// Hook لاستخدام معالج أخطاء الشبكة في المكونات
export const useNetworkErrorHandler = () => {
  const [error, setError] = useState<NetworkError | null>(null);

  const handleError = (error: any) => {
    let errorType: NetworkError['type'] = 'unknown';
    let message = 'حدث خطأ في الشبكة';

    if (!navigator.onLine) {
      errorType = 'offline';
      message = 'لا يوجد اتصال بالإنترنت';
    } else if (error.name === 'AbortError') {
      errorType = 'timeout';
      message = 'انتهت مهلة الاتصال';
    } else if (error.status >= 500) {
      errorType = 'server';
      message = 'خطأ في الخادم';
    }

    setError({
      message,
      type: errorType,
      timestamp: new Date()
    });
  };

  const clearError = () => setError(null);

  return { error, handleError, clearError };
};

export default NetworkErrorHandler;