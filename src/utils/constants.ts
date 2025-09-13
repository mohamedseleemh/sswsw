/**
 * الثوابت العامة للتطبيق
 */

// إعدادات التطبيق
export const APP_CONFIG = {
  NAME: 'سين - متجر إلكتروني',
  VERSION: '1.0.0',
  DESCRIPTION: 'متجر إلكتروني متكامل للمنتجات المختلفة',
  AUTHOR: 'فريق سين',
  CONTACT_EMAIL: 'info@seeen.com',
  SUPPORT_PHONE: '+20123456789'
} as const

// إعدادات الصفحات
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MAX_PAGE_SIZE: 50,
  MIN_PAGE_SIZE: 6
} as const

// إعدادات المنتجات
export const PRODUCT_CONFIG = {
  MAX_IMAGES: 5,
  MAX_TITLE_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 1000,
  MIN_PRICE: 1,
  MAX_PRICE: 100000,
  MAX_QUANTITY: 1000
} as const

// إعدادات الملفات
export const FILE_CONFIG = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword']
} as const

// إعدادات المصادقة
export const AUTH_CONFIG = {
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  PASSWORD_REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^(\+20|0)?1[0125]\d{8}$/
} as const

// حالات الطلبات
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
} as const

// أنواع المستخدمين
export const USER_ROLES = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
  VENDOR: 'vendor'
} as const

// أنواع الدفع
export const PAYMENT_METHODS = {
  CASH_ON_DELIVERY: 'cash_on_delivery',
  CREDIT_CARD: 'credit_card',
  BANK_TRANSFER: 'bank_transfer',
  MOBILE_WALLET: 'mobile_wallet'
} as const

// فئات المنتجات الرئيسية
export const PRODUCT_CATEGORIES = {
  ELECTRONICS: 'electronics',
  CLOTHING: 'clothing',
  HOME_GARDEN: 'home_garden',
  BOOKS: 'books',
  SPORTS: 'sports',
  BEAUTY: 'beauty',
  TOYS: 'toys',
  AUTOMOTIVE: 'automotive'
} as const

// أسماء فئات المنتجات بالعربية
export const CATEGORY_NAMES = {
  [PRODUCT_CATEGORIES.ELECTRONICS]: 'إلكترونيات',
  [PRODUCT_CATEGORIES.CLOTHING]: 'ملابس',
  [PRODUCT_CATEGORIES.HOME_GARDEN]: 'منزل وحديقة',
  [PRODUCT_CATEGORIES.BOOKS]: 'كتب',
  [PRODUCT_CATEGORIES.SPORTS]: 'رياضة',
  [PRODUCT_CATEGORIES.BEAUTY]: 'جمال',
  [PRODUCT_CATEGORIES.TOYS]: 'ألعاب',
  [PRODUCT_CATEGORIES.AUTOMOTIVE]: 'سيارات'
} as const

// أسماء حالات الطلبات بالعربية
export const ORDER_STATUS_NAMES = {
  [ORDER_STATUS.PENDING]: 'في الانتظار',
  [ORDER_STATUS.CONFIRMED]: 'مؤكد',
  [ORDER_STATUS.PROCESSING]: 'قيد التجهيز',
  [ORDER_STATUS.SHIPPED]: 'تم الشحن',
  [ORDER_STATUS.DELIVERED]: 'تم التسليم',
  [ORDER_STATUS.CANCELLED]: 'ملغي',
  [ORDER_STATUS.REFUNDED]: 'مسترد'
} as const

// أسماء طرق الدفع بالعربية
export const PAYMENT_METHOD_NAMES = {
  [PAYMENT_METHODS.CASH_ON_DELIVERY]: 'الدفع عند الاستلام',
  [PAYMENT_METHODS.CREDIT_CARD]: 'بطاقة ائتمان',
  [PAYMENT_METHODS.BANK_TRANSFER]: 'تحويل بنكي',
  [PAYMENT_METHODS.MOBILE_WALLET]: 'محفظة إلكترونية'
} as const

// ألوان الحالات
export const STATUS_COLORS = {
  [ORDER_STATUS.PENDING]: '#f59e0b',
  [ORDER_STATUS.CONFIRMED]: '#3b82f6',
  [ORDER_STATUS.PROCESSING]: '#8b5cf6',
  [ORDER_STATUS.SHIPPED]: '#06b6d4',
  [ORDER_STATUS.DELIVERED]: '#10b981',
  [ORDER_STATUS.CANCELLED]: '#ef4444',
  [ORDER_STATUS.REFUNDED]: '#6b7280'
} as const

// إعدادات التخزين المحلي
export const STORAGE_KEYS = {
  CART: 'seeen_cart',
  USER_PREFERENCES: 'seeen_user_preferences',
  THEME: 'seeen_theme',
  LANGUAGE: 'seeen_language',
  RECENT_SEARCHES: 'seeen_recent_searches',
  WISHLIST: 'seeen_wishlist'
} as const

// إعدادات الشبكة
export const NETWORK_CONFIG = {
  REQUEST_TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000 // 1 second
} as const

// إعدادات التنبيهات
export const NOTIFICATION_CONFIG = {
  DURATION: 4000, // 4 seconds
  MAX_NOTIFICATIONS: 5,
  POSITION: 'top-right'
} as const

// إعدادات البحث
export const SEARCH_CONFIG = {
  MIN_QUERY_LENGTH: 2,
  MAX_QUERY_LENGTH: 100,
  DEBOUNCE_DELAY: 300, // 300ms
  MAX_SUGGESTIONS: 10,
  MAX_RECENT_SEARCHES: 5
} as const

// إعدادات الصور
export const IMAGE_CONFIG = {
  PLACEHOLDER: '/images/placeholder.jpg',
  AVATAR_PLACEHOLDER: '/images/avatar-placeholder.jpg',
  LOGO: '/images/logo.png',
  FAVICON: '/images/favicon.ico',
  QUALITY: 0.8,
  MAX_WIDTH: 1200,
  MAX_HEIGHT: 800,
  THUMBNAIL_SIZE: 200
} as const

// روابط التواصل الاجتماعي
export const SOCIAL_LINKS = {
  FACEBOOK: 'https://facebook.com/seeen',
  TWITTER: 'https://twitter.com/seeen',
  INSTAGRAM: 'https://instagram.com/seeen',
  YOUTUBE: 'https://youtube.com/seeen',
  LINKEDIN: 'https://linkedin.com/company/seeen'
} as const

// إعدادات الخريطة
export const MAP_CONFIG = {
  DEFAULT_ZOOM: 10,
  DEFAULT_CENTER: { lat: 30.0444, lng: 31.2357 }, // القاهرة
  MARKER_ICON: '/images/marker.png'
} as const

// رسائل الأخطاء الشائعة
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'خطأ في الاتصال بالشبكة',
  UNAUTHORIZED: 'غير مصرح لك بالوصول',
  FORBIDDEN: 'ممنوع الوصول',
  NOT_FOUND: 'الصفحة غير موجودة',
  SERVER_ERROR: 'خطأ في الخادم',
  VALIDATION_ERROR: 'خطأ في البيانات المدخلة',
  TIMEOUT_ERROR: 'انتهت مهلة الاتصال'
} as const

// رسائل النجاح الشائعة
export const SUCCESS_MESSAGES = {
  SAVED: 'تم الحفظ بنجاح',
  UPDATED: 'تم التحديث بنجاح',
  DELETED: 'تم الحذف بنجاح',
  CREATED: 'تم الإنشاء بنجاح',
  SENT: 'تم الإرسال بنجاح',
  COPIED: 'تم النسخ بنجاح'
} as const

// أنماط الرسوم المتحركة
export const ANIMATION_CONFIG = {
  DURATION: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500
  },
  EASING: {
    EASE_IN: 'ease-in',
    EASE_OUT: 'ease-out',
    EASE_IN_OUT: 'ease-in-out'
  }
} as const

// إعدادات الأمان
export const SECURITY_CONFIG = {
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  CSRF_TOKEN_HEADER: 'X-CSRF-Token'
} as const

// إعدادات SEO
export const SEO_CONFIG = {
  DEFAULT_TITLE: 'سين - متجر إلكتروني',
  DEFAULT_DESCRIPTION: 'متجر إلكتروني متكامل للمنتجات المختلفة',
  DEFAULT_KEYWORDS: 'متجر إلكتروني، تسوق أونلاين، منتجات، سين',
  DEFAULT_IMAGE: '/images/og-image.jpg',
  SITE_URL: 'https://seeen.com'
} as const