import { jwtDecode } from 'jwt-decode'

// واجهة بيانات المستخدم المحسنة
export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'user'
  name: string
  avatar?: string
  permissions: string[]
  lastLogin?: string
  tokenExpiry: string
  sessionId?: string
  deviceInfo?: string
  ipAddress?: string
}

// واجهة إعدادات الجلسة
export interface SessionConfig {
  maxInactiveTime: number // بالميلي ثانية
  enableAutoRefresh: boolean
  enableDeviceTracking: boolean
  maxConcurrentSessions: number
}

// واجهة بيانات تسجيل الدخول
export interface LoginCredentials {
  username: string
  password: string
  rememberMe?: boolean
}

// واجهة استجابة تسجيل الدخول
export interface LoginResponse {
  success: boolean
  token?: string
  user?: User
  message?: string
  expiresIn?: number
}

// واجهة JWT Token
interface JWTPayload {
  userId: string
  username: string
  role: string
  exp: number
  iat: number
}

class AuthService {
  private readonly TOKEN_KEY = 'sendreen_auth_token'
  private readonly REFRESH_TOKEN_KEY = 'sendreen_refresh_token'
  private readonly USER_KEY = 'sendreen_user_data'
  private readonly SESSION_KEY = 'sendreen_session_data'
  private readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
  
  // إعدادات الجلسة المحسنة
  private sessionConfig: SessionConfig = {
    maxInactiveTime: 30 * 60 * 1000, // 30 دقيقة
    enableAutoRefresh: true,
    enableDeviceTracking: true,
    maxConcurrentSessions: 3
  }
  
  private sessionTimer: NodeJS.Timeout | null = null
  private lastActivity: number = Date.now()
  private retryAttempts: number = 0
  private readonly MAX_RETRY_ATTEMPTS = 3
  
  constructor() {
    this.initializeSession()
    this.setupActivityTracking()
  }
  
  // تهيئة الجلسة
  private initializeSession(): void {
    if (typeof window !== 'undefined') {
      this.updateLastActivity()
      this.startSessionTimer()
    }
  }
  
  // إعداد تتبع النشاط
  private setupActivityTracking(): void {
    if (typeof window !== 'undefined') {
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']
      events.forEach(event => {
        document.addEventListener(event, () => this.updateLastActivity(), true)
      })
    }
  }
  
  // تحديث آخر نشاط
  private updateLastActivity(): void {
    this.lastActivity = Date.now()
  }
  
  // بدء مؤقت الجلسة
  private startSessionTimer(): void {
    if (this.sessionTimer) {
      clearInterval(this.sessionTimer)
    }
    
    this.sessionTimer = setInterval(() => {
      this.checkSessionValidity()
    }, 60000) // فحص كل دقيقة
  }
  
  // فحص صحة الجلسة
  private checkSessionValidity(): void {
    const timeSinceLastActivity = Date.now() - this.lastActivity
    
    if (timeSinceLastActivity > this.sessionConfig.maxInactiveTime) {
      this.handleSessionTimeout()
    } else if (this.sessionConfig.enableAutoRefresh && this.isAuthenticated()) {
      this.autoRefreshToken()
    }
  }
  
  // معالجة انتهاء مهلة الجلسة
  private handleSessionTimeout(): void {
    console.warn('انتهت مهلة الجلسة بسبب عدم النشاط')
    this.logout()
    // يمكن إضافة إشعار للمستخدم هنا
  }
  
  // تحديث تلقائي للرمز المميز
  private async autoRefreshToken(): Promise<void> {
    try {
      const token = this.getToken()
      if (token && this.shouldRefreshToken(token)) {
        await this.refreshToken()
      }
    } catch (error) {
      console.error('خطأ في التحديث التلقائي للرمز المميز:', error)
    }
  }
  
  // التحقق من ضرورة تحديث الرمز المميز
  private shouldRefreshToken(token: string): boolean {
    try {
      const decoded = jwtDecode<JWTPayload>(token)
      const currentTime = Math.floor(Date.now() / 1000)
      const timeUntilExpiry = decoded.exp - currentTime
      
      // تحديث إذا كان الرمز سينتهي خلال 5 دقائق
      return timeUntilExpiry < 300
    } catch {
      return false
    }
  }
  
  // سيتم الحصول على بيانات المستخدمين من قاعدة البيانات عبر API

  // تسجيل الدخول المحسن
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      // إعادة تعيين محاولات إعادة المحاولة
      this.retryAttempts = 0
      
      // إنشاء معلومات الجلسة
      const sessionData = {
        deviceInfo: this.getDeviceInfo(),
        ipAddress: await this.getClientIP(),
        loginTime: new Date().toISOString(),
        userAgent: navigator.userAgent
      }
      
      const response = await this.fetchWithRetry(`${this.API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...credentials,
          sessionData
        })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        return {
          success: false,
          message: this.getErrorMessage(response.status, data.message)
        }
      }
      
      if (data.success && data.token && data.user) {
        // إنشاء معرف جلسة فريد
        const sessionId = this.generateSessionId()
        
        // تحسين بيانات المستخدم
        const enhancedUser = {
          ...data.user,
          sessionId,
          deviceInfo: sessionData.deviceInfo,
          ipAddress: sessionData.ipAddress,
          lastLogin: sessionData.loginTime
        }
        
        // حفظ البيانات بشكل آمن ومشفر
        await this.setSecureStorage(this.TOKEN_KEY, data.token)
        if (data.refreshToken) {
          await this.setSecureStorage(this.REFRESH_TOKEN_KEY, data.refreshToken)
        }
        await this.setSecureStorage(this.USER_KEY, JSON.stringify(enhancedUser))
        await this.setSecureStorage(this.SESSION_KEY, JSON.stringify(sessionData))
        
        // بدء تتبع الجلسة
        this.updateLastActivity()
        this.startSessionTimer()
        
        return {
          success: true,
          token: data.token,
          user: enhancedUser,
          message: data.message || 'تم تسجيل الدخول بنجاح',
          expiresIn: data.expiresIn
        }
      }
      
      return {
        success: false,
        message: data.message || 'فشل في تسجيل الدخول'
      }
      
    } catch (error) {
      console.error('خطأ في تسجيل الدخول:', error)
      return {
        success: false,
        message: this.getErrorMessage(0, 'حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.')
      }
    }
  }
  
  // إعادة المحاولة مع التأخير التدريجي
  private async fetchWithRetry(url: string, options: RequestInit, retries: number = this.MAX_RETRY_ATTEMPTS): Promise<Response> {
    try {
      const response = await fetch(url, options)
      this.retryAttempts = 0
      return response
    } catch (error) {
      if (retries > 0) {
        this.retryAttempts++
        const delay = Math.pow(2, this.retryAttempts) * 1000 // تأخير تدريجي
        await this.sleep(delay)
        return this.fetchWithRetry(url, options, retries - 1)
      }
      throw error
    }
  }
  
  // تأخير
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
  
  // الحصول على معلومات الجهاز
  private getDeviceInfo(): string {
    if (typeof window === 'undefined') return 'Server'
    
    const screen = window.screen
    const navigator = window.navigator
    
    return `${navigator.platform} - ${screen.width}x${screen.height} - ${navigator.language}`
  }
  
  // الحصول على عنوان IP العميل
  private async getClientIP(): Promise<string> {
    try {
      // في التطبيق الحقيقي، يمكن استخدام خدمة للحصول على IP
      return 'Unknown'
    } catch {
      return 'Unknown'
    }
  }
  
  // إنشاء معرف جلسة فريد
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
  
  // الحصول على رسالة خطأ مناسبة
  private getErrorMessage(status: number, defaultMessage: string): string {
    const errorMessages: { [key: number]: string } = {
      400: 'بيانات تسجيل الدخول غير صحيحة',
      401: 'اسم المستخدم أو كلمة المرور غير صحيحة',
      403: 'تم حظر الوصول لهذا الحساب',
      404: 'الخدمة غير متوفرة حالياً',
      429: 'تم تجاوز عدد المحاولات المسموح. يرجى المحاولة لاحقاً',
      500: 'خطأ في الخادم. يرجى المحاولة لاحقاً',
      503: 'الخدمة غير متوفرة مؤقتاً'
    }
    
    return errorMessages[status] || defaultMessage
  }
  
  // تسجيل الخروج المحسن
  async logout(): Promise<void> {
    try {
      const token = this.getToken()
      const sessionData = this.getSecureStorage(this.SESSION_KEY)
      
      // إيقاف مؤقت الجلسة
      if (this.sessionTimer) {
        clearInterval(this.sessionTimer)
        this.sessionTimer = null
      }
      
      // إرسال طلب تسجيل الخروج إلى الخادم
      if (token) {
        try {
          await this.fetchWithRetry(`${this.API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              sessionData: sessionData ? JSON.parse(sessionData) : null
            })
          })
        } catch (error) {
          console.warn('فشل في إرسال طلب تسجيل الخروج إلى الخادم:', error)
        }
      }
      
      // مسح جميع البيانات المحلية
      this.clearAllStorageData()
      
    } catch (error) {
      console.error('خطأ في تسجيل الخروج:', error)
      // مسح البيانات حتى لو فشل الطلب
      this.clearAllStorageData()
    }
  }
  
  // مسح جميع بيانات التخزين
  private clearAllStorageData(): void {
    this.clearSecureStorage(this.TOKEN_KEY)
    this.clearSecureStorage(this.REFRESH_TOKEN_KEY)
    this.clearSecureStorage(this.USER_KEY)
    this.clearSecureStorage(this.SESSION_KEY)
  }
  
  // الحصول على الرمز المميز
  getToken(): string | null {
    return this.getSecureStorage(this.TOKEN_KEY)
  }
  
  // الحصول على رمز التحديث
  getRefreshToken(): string | null {
    return this.getSecureStorage(this.REFRESH_TOKEN_KEY)
  }
  
  // الحصول على بيانات المستخدم
  getUser(): User | null {
    try {
      const userData = this.getSecureStorage(this.USER_KEY)
      return userData ? JSON.parse(userData) : null
    } catch (error) {
      console.error('خطأ في تحليل بيانات المستخدم:', error)
      return null
    }
  }
  
  // التحقق من صحة الرمز المميز
  isTokenValid(): boolean {
    const token = this.getToken()
    if (!token) return false
    
    try {
      const decoded = jwtDecode<JWTPayload>(token)
      const currentTime = Math.floor(Date.now() / 1000)
      return decoded.exp > currentTime
    } catch (error) {
      console.error('خطأ في فك تشفير الرمز المميز:', error)
      return false
    }
  }
  
  // التحقق من المصادقة
  isAuthenticated(): boolean {
    const token = this.getToken()
    const user = this.getUser()
    
    if (!token || !user) return false
    
    // التحقق من انتهاء صلاحية الرمز المميز
    if (!this.isTokenValid()) {
      this.logout() // مسح البيانات المنتهية الصلاحية
      return false
    }
    
    // التحقق من انتهاء صلاحية بيانات المستخدم
    if (user.tokenExpiry && new Date(user.tokenExpiry) < new Date()) {
      this.logout()
      return false
    }
    
    return true
  }
  
  // تحديث الرمز المميز
  async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = this.getRefreshToken()
      if (!refreshToken) return false
      
      // في التطبيق الحقيقي، سيتم إرسال طلب إلى الخادم
      // const response = await fetch(`${this.API_BASE_URL}/auth/refresh`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ refreshToken })
      // })
      
      // محاكاة تحديث الرمز المميز
      const decoded = jwtDecode<JWTPayload>(refreshToken)
      const currentTime = Math.floor(Date.now() / 1000)
      
      if (decoded.exp <= currentTime) {
        this.logout()
        return false
      }
      
      // إنشاء رمز مميز جديد
      const expiresIn = 24 * 60 * 60 * 1000 // 24 ساعة
      const newToken = this.generateMockJWT({
        userId: decoded.userId,
        username: decoded.username,
        role: decoded.role,
        exp: Math.floor((Date.now() + expiresIn) / 1000),
        iat: Math.floor(Date.now() / 1000)
      })
      
      this.setSecureStorage(this.TOKEN_KEY, newToken)
      
      return true
      
    } catch (error) {
      console.error('خطأ في تحديث الرمز المميز:', error)
      this.logout()
      return false
    }
  }
  
  // التحقق من الصلاحيات
  hasPermission(permission: string): boolean {
    const user = this.getUser()
    return user?.permissions.includes(permission) || false
  }
  
  // التحقق من الدور
  hasRole(role: string): boolean {
    const user = this.getUser()
    return user?.role === role
  }
  
  // حفظ آمن ومشفر في التخزين المحلي
  private async setSecureStorage(key: string, value: string): Promise<void> {
    try {
      // تشفير البيانات الحساسة
      const encryptedValue = await this.encryptData(value)
      const storageData = {
        data: encryptedValue,
        timestamp: Date.now(),
        checksum: await this.generateChecksum(value)
      }
      
      localStorage.setItem(key, JSON.stringify(storageData))
    } catch (error) {
      console.error('خطأ في حفظ البيانات:', error)
      throw new Error('فشل في حفظ البيانات بشكل آمن')
    }
  }
  
  // استرجاع آمن ومشفر من التخزين المحلي
  private getSecureStorage(key: string): string | null {
    try {
      const storedData = localStorage.getItem(key)
      if (!storedData) return null
      
      const parsedData = JSON.parse(storedData)
      
      // التحقق من سلامة البيانات
      if (!parsedData.data || !parsedData.checksum) {
        this.clearSecureStorage(key)
        return null
      }
      
      // فك تشفير البيانات
      const decryptedValue = this.decryptData(parsedData.data)
      
      // التحقق من التوقيع
      const expectedChecksum = this.generateChecksumSync(decryptedValue)
      if (expectedChecksum !== parsedData.checksum) {
        console.warn('تم اكتشاف تلاعب في البيانات المخزنة')
        this.clearSecureStorage(key)
        return null
      }
      
      return decryptedValue
    } catch (error) {
      console.error('خطأ في استرجاع البيانات:', error)
      this.clearSecureStorage(key)
      return null
    }
  }
  
  // مسح آمن من التخزين المحلي
  private clearSecureStorage(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('خطأ في مسح البيانات:', error)
    }
  }
  
  // تشفير البيانات (تشفير بسيط - في التطبيق الحقيقي استخدم مكتبة تشفير قوية)
  private async encryptData(data: string): Promise<string> {
    try {
      // تشفير بسيط باستخدام Base64 مع مفتاح
      const key = 'sendreen_secret_key_2024'
      const encrypted = btoa(data + '|' + key)
      return encrypted
    } catch (error) {
      console.error('خطأ في تشفير البيانات:', error)
      return data // إرجاع البيانات غير مشفرة في حالة الخطأ
    }
  }
  
  // فك تشفير البيانات
  private decryptData(encryptedData: string): string {
    try {
      const key = 'sendreen_secret_key_2024'
      const decrypted = atob(encryptedData)
      const parts = decrypted.split('|')
      
      if (parts.length === 2 && parts[1] === key) {
        return parts[0]
      }
      
      throw new Error('مفتاح التشفير غير صحيح')
    } catch (error) {
      console.error('خطأ في فك تشفير البيانات:', error)
      throw error
    }
  }
  
  // إنشاء توقيع للتحقق من سلامة البيانات
  private async generateChecksum(data: string): Promise<string> {
    try {
      // استخدام hash بسيط - في التطبيق الحقيقي استخدم SHA-256
      let hash = 0
      for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i)
        hash = ((hash << 5) - hash) + char
        hash = hash & hash // تحويل إلى 32bit integer
      }
      return hash.toString()
    } catch (error) {
      console.error('خطأ في إنشاء التوقيع:', error)
      return '0'
    }
  }
  
  // إنشاء توقيع متزامن
  private generateChecksumSync(data: string): string {
    try {
      let hash = 0
      for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i)
        hash = ((hash << 5) - hash) + char
        hash = hash & hash
      }
      return hash.toString()
    } catch (error) {
      console.error('خطأ في إنشاء التوقيع:', error)
      return '0'
    }
  }
  
  // إنشاء JWT تجريبي (في التطبيق الحقيقي، يتم إنشاؤه من الخادم)
  private generateMockJWT(payload: JWTPayload): string {
    // هذا مجرد محاكاة - في التطبيق الحقيقي، يتم إنشاء JWT من الخادم
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const payloadStr = btoa(JSON.stringify(payload))
    const signature = btoa('mock-signature') // في التطبيق الحقيقي، يتم إنشاء توقيع حقيقي
    
    return `${header}.${payloadStr}.${signature}`
  }
}

// إنشاء مثيل واحد من خدمة المصادقة
export const authService = new AuthService()
export default authService