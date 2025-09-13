/**
 * تصدير جميع الوظائف المساعدة والأدوات
 */

// تصدير وظائف التنسيق
export * from './formatters'

// تصدير وظائف التحقق
export * from './validators'

// تصدير الثوابت
export * from './constants'

// تصدير الوظائف المساعدة العامة
export {
  delay,
  generateId,
  copyToClipboard,
  fileToBase64,
  compressImage,
  objectToQueryString,
  queryStringToObject,
  deepMerge,
  deepClone,
  arabicToEnglishNumbers,
  englishToArabicNumbers,
  capitalize,
  toCamelCase,
  toKebabCase,
  removeDiacritics,
  bytesToSize,
  secondsToTime,
  hexToRgb,
  rgbToHex,
  isMobile,
  isFeatureSupported,
  debounce,
  throttle
} from './helpers'

// أنواع مساعدة
export interface ApiResponse<T = any> {
  data: T
  message?: string
  success: boolean
  error?: string
}

export interface PaginationParams {
  page: number
  limit: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginationResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface SearchParams {
  query?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  featured?: boolean
}

export interface FilterOptions {
  categories: string[]
  priceRange: { min: number; max: number }
  brands: string[]
  ratings: number[]
  availability: boolean[]
}

export interface SortOption {
  value: string
  label: string
  field: string
  order: 'asc' | 'desc'
}

export interface Breadcrumb {
  label: string
  href?: string
  active?: boolean
}

export interface MenuItem {
  id: string
  label: string
  href?: string
  icon?: string
  children?: MenuItem[]
  active?: boolean
  disabled?: boolean
}

export interface NotificationItem {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
}

export interface Theme {
  name: string
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    surface: string
    text: string
    textSecondary: string
    border: string
    error: string
    warning: string
    success: string
    info: string
  }
  fonts: {
    primary: string
    secondary: string
  }
  spacing: {
    xs: string
    sm: string
    md: string
    lg: string
    xl: string
  }
  borderRadius: {
    sm: string
    md: string
    lg: string
    full: string
  }
  shadows: {
    sm: string
    md: string
    lg: string
  }
}

export interface Language {
  code: string
  name: string
  nativeName: string
  direction: 'ltr' | 'rtl'
  flag: string
}

export interface Address {
  id?: string
  type: 'home' | 'work' | 'other'
  name: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  phone?: string
  isDefault?: boolean
}

export interface PaymentMethod {
  id: string
  type: 'credit_card' | 'debit_card' | 'paypal' | 'bank_transfer'
  name: string
  details: Record<string, any>
  isDefault?: boolean
}

export interface ShippingMethod {
  id: string
  name: string
  description: string
  price: number
  estimatedDays: number
  available: boolean
}

export interface Coupon {
  id: string
  code: string
  type: 'percentage' | 'fixed'
  value: number
  minAmount?: number
  maxDiscount?: number
  expiresAt?: Date
  usageLimit?: number
  usageCount: number
  active: boolean
}

export interface Review {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  productId: string
  rating: number
  title: string
  comment: string
  images?: string[]
  helpful: number
  verified: boolean
  createdAt: Date
  updatedAt: Date
}

export interface WishlistItem {
  id: string
  productId: string
  userId: string
  addedAt: Date
}

export interface ComparisonItem {
  id: string
  productId: string
  userId: string
  addedAt: Date
}

export interface RecentlyViewed {
  productId: string
  viewedAt: Date
}

export interface SearchHistory {
  query: string
  searchedAt: Date
  resultsCount: number
}

// وظائف مساعدة للتعامل مع التواريخ
export const dateHelpers = {
  isToday: (date: Date): boolean => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  },
  
  isYesterday: (date: Date): boolean => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    return date.toDateString() === yesterday.toDateString()
  },
  
  isThisWeek: (date: Date): boolean => {
    const today = new Date()
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()))
    return date >= weekStart
  },
  
  isThisMonth: (date: Date): boolean => {
    const today = new Date()
    return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()
  },
  
  isThisYear: (date: Date): boolean => {
    const today = new Date()
    return date.getFullYear() === today.getFullYear()
  },
  
  daysBetween: (date1: Date, date2: Date): number => {
    const diffTime = Math.abs(date2.getTime() - date1.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  },
  
  addDays: (date: Date, days: number): Date => {
    const result = new Date(date)
    result.setDate(result.getDate() + days)
    return result
  },
  
  startOfDay: (date: Date): Date => {
    const result = new Date(date)
    result.setHours(0, 0, 0, 0)
    return result
  },
  
  endOfDay: (date: Date): Date => {
    const result = new Date(date)
    result.setHours(23, 59, 59, 999)
    return result
  }
}

// وظائف مساعدة للتعامل مع المصفوفات
export const arrayHelpers = {
  unique: <T>(array: T[]): T[] => {
    return [...new Set(array)]
  },
  
  groupBy: <T, K extends keyof T>(array: T[], key: K): Record<string, T[]> => {
    return array.reduce((groups, item) => {
      const group = String(item[key])
      groups[group] = groups[group] || []
      groups[group].push(item)
      return groups
    }, {} as Record<string, T[]>)
  },
  
  sortBy: <T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'asc'): T[] => {
    return [...array].sort((a, b) => {
      const aVal = a[key]
      const bVal = b[key]
      
      if (aVal < bVal) return order === 'asc' ? -1 : 1
      if (aVal > bVal) return order === 'asc' ? 1 : -1
      return 0
    })
  },
  
  chunk: <T>(array: T[], size: number): T[][] => {
    const chunks: T[][] = []
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size))
    }
    return chunks
  },
  
  shuffle: <T>(array: T[]): T[] => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  },
  
  sample: <T>(array: T[], count: number = 1): T[] => {
    const shuffled = arrayHelpers.shuffle(array)
    return shuffled.slice(0, count)
  }
}

// وظائف مساعدة للتعامل مع الكائنات
export const objectHelpers = {
  pick: <T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> => {
    const result = {} as Pick<T, K>
    keys.forEach(key => {
      if (key in obj) {
        result[key] = obj[key]
      }
    })
    return result
  },
  
  omit: <T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
    const result = { ...obj }
    keys.forEach(key => {
      delete result[key]
    })
    return result
  },
  
  isEmpty: (obj: any): boolean => {
    if (obj == null) return true
    if (Array.isArray(obj) || typeof obj === 'string') return obj.length === 0
    if (obj instanceof Map || obj instanceof Set) return obj.size === 0
    return Object.keys(obj).length === 0
  },
  
  hasValue: (obj: any): boolean => {
    return !objectHelpers.isEmpty(obj)
  }
}