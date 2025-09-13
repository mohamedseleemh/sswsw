"use client"

/**
 * مكون رأس الصفحة - يحتوي على شريط التنقل الرئيسي والشعار وأزرار التحكم
 * 
 * الميزات:
 * - شريط تنقل ثابت مع تأثير الضبابية
 * - تبديل بين الوضع الليلي والنهاري
 * - عداد عناصر سلة التسوق
 * - قائمة تنقل متجاوبة للهواتف المحمولة
 * - تتبع القسم النشط باستخدام Intersection Observer
 * - رسوم متحركة وتأثيرات بصرية
 */

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import { Moon, Sun, ShoppingCart, Menu, X, Sparkles } from 'lucide-react'
import { useCart, useErrors } from '@/store/useStore'

const Header = () => {
  // حالات المكون
  const [mounted, setMounted] = useState(false)                    // تتبع تحميل المكون
  const [isMenuOpen, setIsMenuOpen] = useState(false)              // حالة فتح/إغلاق القائمة المحمولة
  const [active, setActive] = useState<'home' | 'product' | 'contact' | null>(null) // القسم النشط حالياً
  
  // الخطافات والمتغيرات
  const { theme, setTheme } = useTheme()                           // إدارة الوضع الليلي/النهاري
  const router = useRouter()                                       // التنقل بين الصفحات
  const { items, isLoading: cartLoading, error: cartError } = useCart()
  const { addError } = useErrors()
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0) // عدد عناصر السلة

  // تأثير جانبي لتتبع الأقسام المرئية وتحديد القسم النشط
  useEffect(() => {
    setMounted(true) // تأكيد تحميل المكون
    
    // أقسام الصفحة المراد تتبعها
    const ids = ['home','product','contact']
    
    // مراقب التقاطع لتحديد القسم المرئي حالياً
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id as any) // تحديث القسم النشط
        }
      })
    }, { 
      rootMargin: '-40% 0px -50% 0px', // هامش للتحكم في نقطة التفعيل
      threshold: 0.1                    // نسبة الرؤية المطلوبة
    })
    
    // ربط المراقب بالعناصر
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    
    // تنظيف المراقب عند إلغاء تحميل المكون
    return () => observer.disconnect()
  }, [])

  // دوال معالجة الأحداث
  const handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const handleCartClick = () => {
    if (cartError) {
      addError({
        message: 'يرجى المحاولة مرة أخرى',
        type: 'error',
        context: 'cart-navigation'
      })
      return
    }
    router.push('/checkout')
  }

  const handleMenuToggle = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const handleLogoClick = () => {
    router.push('/')
  }

  // منع العرض قبل التحميل الكامل لتجنب مشاكل الترطيب
  if (!mounted) {
    return null
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* الشعار */}
          <div 
            className="flex items-center space-x-3 rtl:space-x-reverse cursor-pointer group" 
            onClick={handleLogoClick}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-300">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-display">
                Sendreen Beauty
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-400">عناية بالبشرة</p>
            </div>
          </div>

          {/* التنقل للشاشات الكبيرة */}
          <nav className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
            <a 
              href="#home" 
              className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-300 font-medium"
            >
              الرئيسية
            </a>
            <a 
              href="#product" 
              className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-300 font-medium"
            >
              المنتج
            </a>
            <a 
              href="#contact" 
              className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-300 font-medium"
            >
              التواصل
            </a>
          </nav>

          {/* الأزرار */}
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {/* تبديل الوضع */}
            <button
              onClick={handleThemeToggle}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300"
              aria-label="تبديل الوضع"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* السلة */}
            <button
              onClick={handleCartClick}
              className="relative p-2 rounded-lg bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-800 transition-colors duration-300"
              aria-label="عربة التسوق"
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-rose-600 text-white text-xs rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {/* قائمة الهاتف */}
            <button
              onClick={handleMenuToggle}
              className="md:hidden p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300"
              aria-label="القائمة"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* قائمة الهاتف */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <nav className="flex flex-col space-y-4 p-4">
              <a
                href="#home"
                className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                الرئيسية
              </a>
              <a
                href="#product"
                className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                المنتج
              </a>
              <a
                href="#contact"
                className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                التواصل
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
