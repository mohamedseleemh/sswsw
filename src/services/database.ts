// خدمة قاعدة البيانات المحسنة - مع التخزين المؤقت وإعادة المحاولة
// يمكن ربطها بـ Firebase, Supabase, أو أي قاعدة بيانات أخرى

export interface Product {
  id: string
  name: string
  price: number
  stock: number
  status: 'active' | 'inactive'
  description: string
  image?: string
  category?: string
  createdAt: Date
  updatedAt: Date
}

export interface Order {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  product: string
  productId: string
  quantity: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled'
  date: string
  address?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address?: string
  totalOrders: number
  totalSpent: number
  lastOrderDate?: Date
  createdAt: Date
  segment: 'new' | 'regular' | 'vip'
}

export interface AnalyticsData {
  totalRevenue: number
  totalOrders: number
  totalProducts: number
  totalCustomers: number
  revenueGrowth: number
  ordersGrowth: number
  productsGrowth: number
  customersGrowth: number
  monthlyRevenue: Array<{ month: string; revenue: number }>
  topProducts: Array<{ name: string; sales: number; revenue: number }>
  ordersByStatus: Array<{ status: string; count: number; percentage: number }>
  customerSegments: Array<{ segment: string; count: number; percentage: number }>
}

// واجهة التخزين المؤقت
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

// كلاس خدمة قاعدة البيانات المحسن
class DatabaseService {
  private apiUrl: string
  private apiKey: string
  private cache: Map<string, CacheEntry<any>> = new Map()
  private readonly CACHE_TTL = 5 * 60 * 1000 // 5 دقائق
  private readonly MAX_RETRIES = 3
  private readonly RETRY_DELAY = 1000 // 1 ثانية

  constructor() {
    // يمكن تعديل هذه القيم من متغيرات البيئة
    this.apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
    this.apiKey = process.env.NEXT_PUBLIC_API_KEY || ''
    
    // تنظيف التخزين المؤقت كل 10 دقائق
    setInterval(() => this.cleanupCache(), 10 * 60 * 1000)
  }

  // تنظيف التخزين المؤقت
  private cleanupCache(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }

  // الحصول على البيانات من التخزين المؤقت
  private getCachedData<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    
    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data
  }

  // حفظ البيانات في التخزين المؤقت
  private setCachedData<T>(key: string, data: T, ttl: number = this.CACHE_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  // إعداد headers للطلبات
  private getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
    }
  }

  // معالجة الأخطاء مع إعادة المحاولة
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.text()
      throw new Error(`HTTP ${response.status}: ${error}`)
    }
    return response.json()
  }

  // إعادة المحاولة مع تأخير
  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // تنفيذ الطلب مع إعادة المحاولة
  private async fetchWithRetry<T>(
    url: string, 
    options: RequestInit = {}, 
    retries: number = this.MAX_RETRIES
  ): Promise<T> {
    let lastError: Error
    
    for (let i = 0; i <= retries; i++) {
      try {
        const response = await fetch(url, {
          ...options,
          headers: this.getHeaders(),
        })
        return await this.handleResponse<T>(response)
      } catch (error) {
        lastError = error as Error
        
        if (i < retries) {
          await this.sleep(this.RETRY_DELAY * Math.pow(2, i)) // تأخير متزايد
        }
      }
    }
    
    throw lastError!
  }

  // === خدمات المنتجات المحسنة ===
  async getProducts(): Promise<Product[]> {
    const cacheKey = 'products'
    
    // التحقق من التخزين المؤقت أولاً
    const cachedData = this.getCachedData<Product[]>(cacheKey)
    if (cachedData) {
      return cachedData
    }
    
    try {
      const data = await this.fetchWithRetry<Product[]>(`${this.apiUrl}/products`)
      this.setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('خطأ في جلب المنتجات:', error)
      throw error
    }
  }

  async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    try {
      const data = await this.fetchWithRetry<Product>(`${this.apiUrl}/products`, {
        method: 'POST',
        body: JSON.stringify({
          ...product,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      })
      
      // تحديث التخزين المؤقت
      this.cache.delete('products')
      
      return data
    } catch (error) {
      console.error('خطأ في إنشاء المنتج:', error)
      throw error
    }
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    try {
      const data = await this.fetchWithRetry<Product>(`${this.apiUrl}/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...product,
          updatedAt: new Date(),
        }),
      })
      
      // تحديث التخزين المؤقت
      this.cache.delete('products')
      
      return data
    } catch (error) {
      console.error('خطأ في تحديث المنتج:', error)
      throw error
    }
  }

  async deleteProduct(id: string): Promise<void> {
    try {
      await this.fetchWithRetry<void>(`${this.apiUrl}/products/${id}`, {
        method: 'DELETE',
      })
      
      // تحديث التخزين المؤقت
      this.cache.delete('products')
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error)
      throw error
    }
  }

  // === خدمات الطلبات المحسنة ===
  async getOrders(): Promise<Order[]> {
    const cacheKey = 'orders'
    
    // التحقق من التخزين المؤقت أولاً
    const cachedData = this.getCachedData<Order[]>(cacheKey)
    if (cachedData) {
      return cachedData
    }
    
    try {
      const data = await this.fetchWithRetry<Order[]>(`${this.apiUrl}/orders`)
      this.setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('خطأ في جلب الطلبات:', error)
      throw error
    }
  }

  async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    try {
      const data = await this.fetchWithRetry<Order>(`${this.apiUrl}/orders`, {
        method: 'POST',
        body: JSON.stringify({
          ...order,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      })
      
      // تحديث التخزين المؤقت
      this.cache.delete('orders')
      this.cache.delete('analytics')
      
      return data
    } catch (error) {
      console.error('خطأ في إنشاء الطلب:', error)
      throw error
    }
  }

  async updateOrder(id: string, order: Partial<Order>): Promise<Order> {
    try {
      const data = await this.fetchWithRetry<Order>(`${this.apiUrl}/orders/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...order,
          updatedAt: new Date(),
        }),
      })
      
      // تحديث التخزين المؤقت
      this.cache.delete('orders')
      this.cache.delete('analytics')
      
      return data
    } catch (error) {
      console.error('خطأ في تحديث الطلب:', error)
      throw error
    }
  }

  async deleteOrder(id: string): Promise<void> {
    try {
      await this.fetchWithRetry<void>(`${this.apiUrl}/orders/${id}`, {
        method: 'DELETE',
      })
      
      // تحديث التخزين المؤقت
      this.cache.delete('orders')
      this.cache.delete('analytics')
    } catch (error) {
      console.error('خطأ في حذف الطلب:', error)
      throw error
    }
  }

  // === خدمات العملاء المحسنة ===
  async getCustomers(): Promise<Customer[]> {
    const cacheKey = 'customers'
    
    // التحقق من التخزين المؤقت أولاً
    const cachedData = this.getCachedData<Customer[]>(cacheKey)
    if (cachedData) {
      return cachedData
    }
    
    try {
      const data = await this.fetchWithRetry<Customer[]>(`${this.apiUrl}/customers`)
      this.setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('خطأ في جلب العملاء:', error)
      throw error
    }
  }

  // === خدمات التحليلات المحسنة ===
  async getAnalytics(): Promise<AnalyticsData> {
    const cacheKey = 'analytics'
    
    // التحقق من التخزين المؤقت أولاً (مدة أقصر للتحليلات)
    const cachedData = this.getCachedData<AnalyticsData>(cacheKey)
    if (cachedData) {
      return cachedData
    }
    
    try {
      const data = await this.fetchWithRetry<AnalyticsData>(`${this.apiUrl}/analytics`)
      // تخزين مؤقت لمدة دقيقتين فقط للتحليلات
      this.setCachedData(cacheKey, data, 2 * 60 * 1000)
      return data
    } catch (error) {
      console.error('خطأ في جلب التحليلات:', error)
      throw error
    }
  }

  // === رفع الصور ===
  async uploadImage(file: File): Promise<string> {
    try {
      const formData = new FormData()
      formData.append('image', file)

      const response = await fetch(`${this.apiUrl}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData,
      })

      const result = await this.handleResponse<{ url: string }>(response)
      return result.url
    } catch (error) {
      console.error('خطأ في رفع الصورة:', error)
      // إرجاع URL تجريبي في حالة الخطأ
      return URL.createObjectURL(file)
    }
  }

  // تم إزالة البيانات التجريبية - سيتم الحصول على البيانات من قاعدة البيانات الحقيقية
}

// إنشاء instance واحد من الخدمة
export const databaseService = new DatabaseService()
export default databaseService