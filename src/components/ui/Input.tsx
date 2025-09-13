"use client"

/**
 * مكونات الإدخال - توفر حقول إدخال قابلة للتخصيص مع دعم التحقق والأيقونات
 * 
 * @component Input - حقل إدخال نص مع دعم كلمات المرور والأيقونات
 * @component Textarea - منطقة نص متعددة الأسطر
 * @component Select - قائمة اختيار منسدلة
 */

import * as React from 'react'
import { cn } from '@/utils/helpers'
import { Eye, EyeOff } from 'lucide-react'

/**
 * واجهة خصائص مكون الإدخال
 * تمتد من خصائص HTML input وتضيف خصائص مخصصة
 */
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string                    // تسمية الحقل (اختياري)
  error?: string                    // رسالة خطأ (اختياري)
  helperText?: string               // نص مساعد (اختياري)
  leftIcon?: React.ReactNode        // أيقونة على اليسار (اختياري)
  rightIcon?: React.ReactNode       // أيقونة على اليمين (اختياري)
  variant?: 'default' | 'filled' | 'outlined' // نمط الحقل
}

/**
 * مكون حقل الإدخال
 * يدعم أنماط متنوعة، الأيقونات، التحقق من الأخطاء، وإظهار/إخفاء كلمة المرور
 * 
 * @param label - تسمية الحقل
 * @param error - رسالة خطأ لعرضها
 * @param helperText - نص مساعد
 * @param leftIcon - أيقونة على اليسار
 * @param rightIcon - أيقونة على اليمين
 * @param variant - نمط الحقل (default, filled, outlined)
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, helperText, leftIcon, rightIcon, variant = 'default', ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false)
    const isPassword = type === 'password'
    const inputType = isPassword && showPassword ? 'text' : type

    const inputClasses = cn(
      "flex h-9 w-full rounded-md border border-gray-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:placeholder:text-gray-400 dark:focus-visible:ring-gray-300",
      {
        'border-red-500 focus-visible:ring-red-400': error,
        'bg-gray-50 dark:bg-gray-900': variant === 'filled',
        'border-2': variant === 'outlined',
        'pl-10': leftIcon,
        'pr-10': rightIcon || isPassword,
      },
      className
    )

    return (
      <div className="w-full">
        {label && (
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-gray-700 dark:text-gray-300">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}
          <input
            type={inputType}
            className={inputClasses}
            ref={ref}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
          {rightIcon && !isPassword && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{helperText}</p>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

// Textarea Component
/**
 * واجهة خصائص مكون منطقة النص
 * تمتد من خصائص HTML textarea وتضيف خصائص مخصصة
 */
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string                    // تسمية الحقل (اختياري)
  error?: string                    // رسالة خطأ (اختياري)
  helperText?: string               // نص مساعد (اختياري)
}

/**
 * مكون منطقة النص
 * حقل إدخال متعدد الأسطر مع دعم التحقق من الأخطاء والنصوص المساعدة
 * 
 * @param label - تسمية الحقل
 * @param error - رسالة خطأ لعرضها
 * @param helperText - نص مساعد
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-gray-700 dark:text-gray-300">
            {label}
          </label>
        )}
        <textarea
          className={cn(
            "flex min-h-[60px] w-full rounded-md border border-gray-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:placeholder:text-gray-400 dark:focus-visible:ring-gray-300",
            {
              'border-red-500 focus-visible:ring-red-400': error,
            },
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{helperText}</p>
        )}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

// Select Component
/**
 * واجهة خصائص مكون القائمة المنسدلة
 * تمتد من خصائص HTML select وتضيف خصائص مخصصة
 */
export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string                    // تسمية الحقل (اختياري)
  error?: string                    // رسالة خطأ (اختياري)
  helperText?: string               // نص مساعد (اختياري)
  options: { value: string; label: string }[] // قائمة الخيارات (مطلوب)
  placeholder?: string              // نص العنصر النائب (اختياري)
}

/**
 * مكون القائمة المنسدلة
 * قائمة اختيار مع دعم التحقق من الأخطاء والنصوص المساعدة
 * 
 * @param label - تسمية الحقل
 * @param error - رسالة خطأ لعرضها
 * @param helperText - نص مساعد
 * @param options - قائمة الخيارات المتاحة
 * @param placeholder - نص العنصر النائب
 */
const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, helperText, options, placeholder, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-gray-700 dark:text-gray-300">
            {label}
          </label>
        )}
        <select
          className={cn(
            "flex h-9 w-full rounded-md border border-gray-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:focus-visible:ring-gray-300",
            {
              'border-red-500 focus-visible:ring-red-400': error,
            },
            className
          )}
          ref={ref}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{helperText}</p>
        )}
      </div>
    )
  }
)
Select.displayName = "Select"

export { Input, Textarea, Select }