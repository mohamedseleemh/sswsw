"use client"

import { memo } from 'react'
import { Loader2, Sparkles } from 'lucide-react'

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'spinner' | 'dots' | 'pulse' | 'brand'
  text?: string
  fullScreen?: boolean
  className?: string
}

/**
 * مكون التحميل - يعرض مؤشرات تحميل مختلفة
 * 
 * الميزات:
 * - أحجام متعددة (sm, md, lg, xl)
 * - أنواع مختلفة من المؤشرات
 * - إمكانية عرض نص مخصص
 * - وضع الشاشة الكاملة
 * - تصميم متجاوب ومتوافق مع الوضع الليلي
 */
const Loading = memo<LoadingProps>(({ 
  size = 'md', 
  variant = 'spinner', 
  text, 
  fullScreen = false,
  className = ''
}) => {
  // أحجام المؤشرات
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  }

  // أحجام النصوص
  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  }

  // مكون المؤشر الدوار
  const SpinnerLoader = () => (
    <Loader2 className={`${sizes[size]} animate-spin text-primary-600 dark:text-primary-400`} />
  )

  // مكون النقاط المتحركة
  const DotsLoader = () => (
    <div className="flex space-x-1 rtl:space-x-reverse">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`${size === 'sm' ? 'w-2 h-2' : size === 'md' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-5 h-5'} bg-primary-600 dark:bg-primary-400 rounded-full animate-bounce`}
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  )

  // مكون النبضة
  const PulseLoader = () => (
    <div className={`${sizes[size]} bg-primary-600 dark:bg-primary-400 rounded-full animate-pulse`} />
  )

  // مكون العلامة التجارية
  const BrandLoader = () => (
    <div className="flex flex-col items-center space-y-3">
      <div className={`${size === 'sm' ? 'w-8 h-8' : size === 'md' ? 'w-12 h-12' : size === 'lg' ? 'w-16 h-16' : 'w-20 h-20'} bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-lg animate-pulse`}>
        <Sparkles className={`${size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : size === 'lg' ? 'w-8 h-8' : 'w-10 h-10'} text-white animate-spin-slow`} />
      </div>
      <div className="text-center">
        <h3 className={`font-bold text-gray-900 dark:text-white font-display ${textSizes[size]}`}>
          Sendreen Beauty
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          عناية بالبشرة ✨
        </p>
      </div>
    </div>
  )

  // اختيار نوع المؤشر
  const renderLoader = () => {
    switch (variant) {
      case 'dots':
        return <DotsLoader />
      case 'pulse':
        return <PulseLoader />
      case 'brand':
        return <BrandLoader />
      default:
        return <SpinnerLoader />
    }
  }

  // محتوى التحميل
  const content = (
    <div className={`flex flex-col items-center justify-center space-y-3 ${className}`}>
      {renderLoader()}
      {text && variant !== 'brand' && (
        <p className={`text-gray-600 dark:text-gray-300 font-medium ${textSizes[size]} text-center`}>
          {text}
        </p>
      )}
      {text && variant === 'brand' && (
        <p className={`text-gray-600 dark:text-gray-300 font-medium ${textSizes[size]} text-center mt-2`}>
          {text}
        </p>
      )}
    </div>
  )

  // عرض الشاشة الكاملة
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {content}
        </div>
      </div>
    )
  }

  return content
})

Loading.displayName = 'Loading'

/**
 * مكون شبكة التحميل - يعرض مؤشرات تحميل في شكل شبكة
 */
interface LoadingGridProps {
  items?: number
  className?: string
}

export const LoadingGrid = memo<LoadingGridProps>(({ items = 6, className = '' }) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden animate-pulse">
          <div className="h-48 bg-gray-200 dark:bg-gray-700"></div>
          <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          </div>
        </div>
      ))}
    </div>
  )
})

LoadingGrid.displayName = 'LoadingGrid'

export default Loading

// مكونات مساعدة للاستخدام السريع
export const LoadingSpinner = memo<Omit<LoadingProps, 'variant'>>(props => (
  <Loading {...props} variant="spinner" />
))

export const LoadingDots = memo<Omit<LoadingProps, 'variant'>>(props => (
  <Loading {...props} variant="dots" />
))

export const LoadingPulse = memo<Omit<LoadingProps, 'variant'>>(props => (
  <Loading {...props} variant="pulse" />
))

export const LoadingBrand = memo<Omit<LoadingProps, 'variant'>>(props => (
  <Loading {...props} variant="brand" />
))

LoadingSpinner.displayName = 'LoadingSpinner'
LoadingDots.displayName = 'LoadingDots'
LoadingPulse.displayName = 'LoadingPulse'
LoadingBrand.displayName = 'LoadingBrand'