/**
 * ملف الثوابت الرئيسي للمشروع
 * يحتوي على جميع القيم الثابتة المستخدمة في التطبيق
 */

// معلومات الشركة والعلامة التجارية
export const COMPANY_INFO = {
  name: 'سندرين',
  tagline: 'حلويات طبيعية بطعم استثنائي',
  description: 'نقدم أجود أنواع الحلويات والكيك المصنوعة من مكونات طبيعية 100%',
  phone: '+966 50 123 4567',
  email: 'info@sendreen.com',
  address: 'القاهرة، جمهورية مصر العربية',
  socialMedia: {
    instagram: 'https://instagram.com/sendreen',
    twitter: 'https://twitter.com/sendreen',
    facebook: 'https://facebook.com/sendreen',
    whatsapp: 'https://wa.me/966501234567'
  }
} as const

// إعدادات التطبيق
export const APP_CONFIG = {
  name: 'Sendreen',
  version: '1.0.0',
  defaultLanguage: 'ar',
  defaultTheme: 'light',
  currency: 'SAR',
  currencySymbol: 'ريال',
  timezone: 'Asia/Riyadh'
} as const

// مسارات التنقل الرئيسية
export const ROUTES = {
  home: '/',
  products: '/products',
  about: '/about',
  contact: '/contact',
  checkout: '/checkout',
  admin: {
    login: '/admin/login',
    dashboard: '/admin/dashboard',
    orders: '/admin/orders',
    products: '/admin/products'
  }
} as const

// فئات المنتجات
export const PRODUCT_CATEGORIES = [
  { id: 'cakes', name: 'كيك', icon: '🎂' },
  { id: 'sweets', name: 'حلويات', icon: '🍬' },
  { id: 'beverages', name: 'مشروبات', icon: '☕' },
  { id: 'special', name: 'منتجات خاصة', icon: '⭐' }
] as const

// حالات الطلبات
export const ORDER_STATUSES = {
  pending: { label: 'قيد الانتظار', color: 'yellow', icon: '⏳' },
  confirmed: { label: 'مؤكد', color: 'blue', icon: '✅' },
  processing: { label: 'قيد التحضير', color: 'orange', icon: '👨‍🍳' },
  ready: { label: 'جاهز للاستلام', color: 'green', icon: '📦' },
  delivered: { label: 'تم التسليم', color: 'green', icon: '🚚' },
  cancelled: { label: 'ملغي', color: 'red', icon: '❌' }
} as const

// طرق الدفع المتاحة
export const PAYMENT_METHODS = [
  { id: 'cash', name: 'الدفع عند الاستلام', icon: '💵' },
  { id: 'card', name: 'بطاقة ائتمانية', icon: '💳' },
  { id: 'bank', name: 'تحويل بنكي', icon: '🏦' },
  { id: 'wallet', name: 'محفظة رقمية', icon: '📱' }
] as const

// إعدادات واجهة المستخدم
export const UI_CONFIG = {
  // أحجام الشاشات
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },
  // مدة الانتقالات
  transitions: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms'
  },
  // أحجام المكونات
  sizes: {
    header: '80px',
    footer: '200px',
    sidebar: '280px'
  }
} as const

// رسائل النظام
export const MESSAGES = {
  success: {
    orderPlaced: 'تم إرسال طلبك بنجاح! سنتواصل معك قريباً',
    productAdded: 'تم إضافة المنتج إلى السلة',
    profileUpdated: 'تم تحديث الملف الشخصي بنجاح',
    loginSuccess: 'تم تسجيل الدخول بنجاح'
  },
  error: {
    networkError: 'خطأ في الاتصال، يرجى المحاولة مرة أخرى',
    invalidCredentials: 'بيانات تسجيل الدخول غير صحيحة',
    productNotFound: 'المنتج غير موجود',
    cartEmpty: 'السلة فارغة'
  },
  validation: {
    required: 'هذا الحقل مطلوب',
    invalidEmail: 'البريد الإلكتروني غير صحيح',
    invalidPhone: 'رقم الهاتف غير صحيح',
    minLength: 'يجب أن يكون النص أطول من {min} أحرف',
    maxLength: 'يجب أن يكون النص أقصر من {max} حرف'
  }
} as const

// إعدادات الأداء
export const PERFORMANCE_CONFIG = {
  // عدد المنتجات في الصفحة الواحدة
  productsPerPage: 12,
  // مدة انتظار الطلبات (بالثواني)
  requestTimeout: 30,
  // حد أقصى لحجم الصورة (بالميجابايت)
  maxImageSize: 5,
  // أنواع الملفات المسموحة للصور
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  // مدة انتظار البحث (بالميلي ثانية)
  searchDebounceTime: 300
} as const

// تم إزالة البيانات التجريبية - سيتم الحصول على البيانات من قاعدة البيانات

// تصدير جميع الثوابت
export default {
  COMPANY_INFO,
  APP_CONFIG,
  ROUTES,
  PRODUCT_CATEGORIES,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  UI_CONFIG,
  MESSAGES,
  PERFORMANCE_CONFIG
}