/**
 * ملف الدوال المساعدة للمشروع
 * يحتوي على دوال مفيدة للاستخدام في جميع أنحاء التطبيق
 */

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * دالة لدمج فئات CSS بذكاء
 * تستخدم clsx و tailwind-merge لتجنب التعارضات
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * دالة لتنسيق العملة
 * تحول الرقم إلى تنسيق عملة مع اللغة العربية
 */
export function formatCurrency(amount: number, currency: string = 'SAR'): string {
  return new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * دالة لتنسيق التاريخ
 * تحول التاريخ إلى تنسيق عربي مقروء
 */
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dateObj)
}

/**
 * دالة لإنشاء معرف فريد
 * تنشئ معرف عشوائي قصير للاستخدام في العناصر
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

/**
 * دالة لتأخير تنفيذ الدالة (Debounce)
 * مفيدة للبحث والتحقق من صحة البيانات
 * تمنع تنفيذ الدالة أكثر من مرة في فترة زمنية محددة
 * 
 * @param func - الدالة المراد تأخير تنفيذها
 * @param wait - مدة التأخير بالميلي ثانية
 * @returns دالة جديدة مع تأخير التنفيذ
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * دالة لتحديد معدل تنفيذ الدالة (Throttle)
 * مفيدة للأحداث المتكررة مثل التمرير والنقر المتكرر
 * تضمن تنفيذ الدالة مرة واحدة فقط في الفترة الزمنية المحددة
 * 
 * @param func - الدالة المراد تحديد معدل تنفيذها
 * @param limit - الحد الأدنى للوقت بين التنفيذات بالميلي ثانية
 * @returns دالة جديدة مع تحديد معدل التنفيذ
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * دالة للتحقق من صحة البريد الإلكتروني
 * تستخدم تعبير منتظم للتحقق من تنسيق البريد الإلكتروني
 * 
 * @param email - البريد الإلكتروني المراد التحقق منه
 * @returns true إذا كان البريد الإلكتروني صحيحاً، false إذا لم يكن كذلك
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * دالة للتحقق من صحة رقم الهاتف السعودي
 * تدعم الأرقام التي تبدأ بـ +966 أو 05 أو 5
 * 
 * @param phone - رقم الهاتف المراد التحقق منه
 * @returns true إذا كان رقم الهاتف صحيحاً، false إذا لم يكن كذلك
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^(\+966|966|0)?5[0-9]{8}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

/**
 * دالة لاقتطاع النص وإضافة نقاط في النهاية
 * مفيدة لعرض النصوص الطويلة في مساحة محدودة
 * 
 * @param text - النص المراد اقتطاعه
 * @param maxLength - الحد الأقصى لطول النص
 * @returns النص المقتطع مع نقاط في النهاية إذا لزم الأمر
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * دالة لجعل أول حرف كبير في النص
 * تحول الحرف الأول إلى حرف كبير والباقي يبقى كما هو
 * 
 * @param str - النص المراد تعديله
 * @returns النص مع أول حرف كبير
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * دالة لتحويل النص إلى slug مناسب للروابط
 * تحول النص إلى تنسيق مناسب للاستخدام في URLs
 * 
 * @param text - النص المراد تحويله
 * @returns النص المحول إلى slug
 * 
 * @example
 * slugify('مرحبا بكم في سندرين') // 'مرحبا-بكم-في-سندرين'
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}