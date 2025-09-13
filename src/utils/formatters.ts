/**
 * وظائف التنسيق والتحويل
 */

/**
 * تنسيق السعر بالعملة المصرية
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(price)
}

/**
 * تنسيق الأرقام بالفواصل
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ar-EG').format(num)
}

/**
 * تنسيق التاريخ بالعربية
 */
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(dateObj)
}

/**
 * تنسيق التاريخ والوقت
 */
export function formatDateTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj)
}

/**
 * تنسيق الوقت النسبي (منذ كم من الوقت)
 */
export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return 'الآن'
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `منذ ${diffInMinutes} دقيقة`
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `منذ ${diffInHours} ساعة`
  }
  
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) {
    return `منذ ${diffInDays} يوم`
  }
  
  const diffInWeeks = Math.floor(diffInDays / 7)
  if (diffInWeeks < 4) {
    return `منذ ${diffInWeeks} أسبوع`
  }
  
  const diffInMonths = Math.floor(diffInDays / 30)
  if (diffInMonths < 12) {
    return `منذ ${diffInMonths} شهر`
  }
  
  const diffInYears = Math.floor(diffInDays / 365)
  return `منذ ${diffInYears} سنة`
}

/**
 * تنسيق رقم الهاتف المصري
 */
export function formatPhoneNumber(phone: string): string {
  // إزالة جميع الرموز غير الرقمية
  const cleaned = phone.replace(/\D/g, '')
  
  // إذا كان الرقم يبدأ بـ 20 (كود مصر)
  if (cleaned.startsWith('20')) {
    const number = cleaned.substring(2)
    return `+20 ${number.substring(0, 3)} ${number.substring(3, 6)} ${number.substring(6)}`
  }
  
  // إذا كان الرقم يبدأ بـ 0
  if (cleaned.startsWith('0')) {
    const number = cleaned.substring(1)
    return `${number.substring(0, 3)} ${number.substring(3, 6)} ${number.substring(6)}`
  }
  
  // تنسيق افتراضي
  return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6)}`
}

/**
 * تقصير النص مع إضافة نقاط
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text
  }
  
  return text.substring(0, maxLength).trim() + '...'
}

/**
 * تحويل النص إلى slug (للروابط)
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // إزالة الرموز الخاصة
    .replace(/[\s_-]+/g, '-') // استبدال المسافات بشرطات
    .replace(/^-+|-+$/g, '') // إزالة الشرطات من البداية والنهاية
}

/**
 * تحويل البايتات إلى حجم قابل للقراءة
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 بايت'
  
  const k = 1024
  const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * تنسيق النسبة المئوية
 */
export function formatPercentage(value: number, total: number): string {
  if (total === 0) return '0%'
  
  const percentage = (value / total) * 100
  return `${percentage.toFixed(1)}%`
}

/**
 * تحويل الرقم إلى ترتيبي (أول، ثاني، ثالث...)
 */
export function formatOrdinal(num: number): string {
  const ordinals = {
    1: 'الأول',
    2: 'الثاني',
    3: 'الثالث',
    4: 'الرابع',
    5: 'الخامس',
    6: 'السادس',
    7: 'السابع',
    8: 'الثامن',
    9: 'التاسع',
    10: 'العاشر'
  }
  
  return ordinals[num as keyof typeof ordinals] || `${num}`
}

/**
 * تنسيق حالة الطلب
 */
export function formatOrderStatus(status: string): string {
  const statusMap: Record<string, string> = {
    'pending': 'في الانتظار',
    'confirmed': 'مؤكد',
    'processing': 'قيد التجهيز',
    'shipped': 'تم الشحن',
    'delivered': 'تم التسليم',
    'cancelled': 'ملغي',
    'refunded': 'مسترد'
  }
  
  return statusMap[status] || status
}

/**
 * تنسيق لون حالة الطلب
 */
export function getOrderStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    'pending': 'text-yellow-600 bg-yellow-100',
    'confirmed': 'text-blue-600 bg-blue-100',
    'processing': 'text-purple-600 bg-purple-100',
    'shipped': 'text-indigo-600 bg-indigo-100',
    'delivered': 'text-green-600 bg-green-100',
    'cancelled': 'text-red-600 bg-red-100',
    'refunded': 'text-gray-600 bg-gray-100'
  }
  
  return colorMap[status] || 'text-gray-600 bg-gray-100'
}