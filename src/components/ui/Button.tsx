"use client"

/**
 * مكون الزر الأساسي - يوفر أزرار قابلة للتخصيص مع أنماط وأحجام متنوعة
 * يدعم حالات التحميل، الأيقونات، والتفاعلات المختلفة
 * 
 * @component Button - الزر الأساسي
 * @component IconButton - زر مع أيقونة فقط
 * @component LoadingButton - زر مع حالة تحميل
 */

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/helpers'

/**
 * متغيرات أنماط الزر - تحدد الأشكال والأحجام المختلفة للأزرار
 * يستخدم class-variance-authority لإدارة الأنماط بطريقة منظمة
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:          // النمط الافتراضي - رمادي داكن
          "bg-gray-900 text-gray-50 shadow hover:bg-gray-900/90 dark:bg-gray-50 dark:text-gray-900 dark:hover:bg-gray-50/90",
        destructive:      // نمط التحذير - أحمر للعمليات الخطيرة
          "bg-red-500 text-gray-50 shadow-sm hover:bg-red-500/90 dark:bg-red-900 dark:text-gray-50 dark:hover:bg-red-900/90",
        outline:          // نمط الحدود - شفاف مع حدود
          "border border-gray-200 bg-white shadow-sm hover:bg-gray-100 hover:text-gray-900 dark:border-gray-800 dark:bg-gray-950 dark:hover:bg-gray-800 dark:hover:text-gray-50",
        secondary:        // النمط الثانوي - رمادي فاتح
          "bg-gray-100 text-gray-900 shadow-sm hover:bg-gray-100/80 dark:bg-gray-800 dark:text-gray-50 dark:hover:bg-gray-800/80",
        ghost:            // نمط الشبح - شفاف مع تأثير hover
          "hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-50",
        link:             // نمط الرابط - نص مع خط سفلي
          "text-gray-900 underline-offset-4 hover:underline dark:text-gray-50",
        primary:          // النمط الأساسي - تدرج أزرق بنفسجي
          "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200",
        success:          // نمط النجاح - أخضر
          "bg-green-600 text-white shadow hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800",
        warning:          // نمط التحذير - أصفر
          "bg-yellow-500 text-white shadow hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-700",
        gradient:         // نمط التدرج - تدرج ملون جذاب
          "bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
      },
      size: {
        default: "h-9 px-4 py-2",      // الحجم الافتراضي
        sm: "h-8 rounded-md px-3 text-xs",  // حجم صغير
        lg: "h-10 rounded-md px-8",         // حجم كبير
        xl: "h-12 rounded-lg px-10 text-base", // حجم كبير جداً
        icon: "h-9 w-9",                   // حجم الأيقونة (مربع)
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/**
 * واجهة خصائص مكون الزر الأساسي
 * تمتد من خصائص HTML button وتضيف خصائص مخصصة
 */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean                 // استخدام Slot بدلاً من button
  loading?: boolean                 // حالة التحميل
  leftIcon?: React.ReactNode        // أيقونة على اليسار
  rightIcon?: React.ReactNode       // أيقونة على اليمين
}

/**
 * مكون الزر الأساسي
 * يدعم أنماط وأحجام متنوعة مع إمكانية إضافة أيقونات وحالة تحميل
 * 
 * @param variant - نمط الزر (default, primary, secondary, إلخ)
 * @param size - حجم الزر (sm, default, lg, xl, icon)
 * @param loading - حالة التحميل
 * @param leftIcon - أيقونة على اليسار
 * @param rightIcon - أيقونة على اليمين
 * @param asChild - استخدام Slot للتحكم في العنصر المُرجع
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        )}
        {!loading && leftIcon && (
          <span className="mr-2 rtl:mr-0 rtl:ml-2">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && (
          <span className="ml-2 rtl:ml-0 rtl:mr-2">{rightIcon}</span>
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

// Specialized Button Components
/**
 * واجهة خصائص زر الأيقونة
 * زر مخصص لعرض أيقونة واحدة فقط مع تسمية للوصولية
 */
interface IconButtonProps extends Omit<ButtonProps, 'leftIcon' | 'rightIcon'> {
  icon: React.ReactNode             // الأيقونة المراد عرضها
  'aria-label': string              // تسمية للوصولية (مطلوبة)
}

/**
 * مكون زر الأيقونة
 * زر مُحسّن لعرض أيقونة واحدة فقط مع دعم كامل للوصولية
 * 
 * @param icon - الأيقونة المراد عرضها
 * @param aria-label - تسمية للوصولية (مطلوبة)
 */
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, className, size = "icon", ...props }, ref) => {
    return (
      <Button
        ref={ref}
        size={size}
        className={cn("shrink-0", className)}
        {...props}
      >
        {icon}
      </Button>
    )
  }
)
IconButton.displayName = "IconButton"

/**
 * واجهة خصائص زر التحميل
 * يمتد من ButtonProps ويضيف نص التحميل
 */
interface LoadingButtonProps extends ButtonProps {
  loadingText?: string              // النص المعروض أثناء التحميل
}

/**
 * مكون زر التحميل
 * زر مُحسّن لعرض حالة التحميل مع نص اختياري
 * 
 * @param loading - حالة التحميل
 * @param loadingText - النص المعروض أثناء التحميل
 */
const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  ({ children, loading, loadingText, ...props }, ref) => {
    return (
      <Button ref={ref} loading={loading} {...props}>
        {loading && loadingText ? loadingText : children}
      </Button>
    )
  }
)
LoadingButton.displayName = "LoadingButton"

export { Button, IconButton, LoadingButton, buttonVariants }