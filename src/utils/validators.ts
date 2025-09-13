/**
 * وظائف التحقق من صحة البيانات
 */

/**
 * التحقق من صحة البريد الإلكتروني
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim())
}

/**
 * التحقق من صحة رقم الهاتف المصري
 */
export function isValidEgyptianPhone(phone: string): boolean {
  // إزالة جميع الرموز غير الرقمية
  const cleaned = phone.replace(/\D/g, '')
  
  // التحقق من الأنماط المختلفة للأرقام المصرية
  const patterns = [
    /^01[0125][0-9]{8}$/, // أرقام الموبايل المصرية
    /^2001[0125][0-9]{8}$/, // مع كود الدولة
    /^\+2001[0125][0-9]{8}$/ // مع علامة الزائد
  ]
  
  return patterns.some(pattern => pattern.test(cleaned))
}

/**
 * التحقق من قوة كلمة المرور
 */
export function validatePassword(password: string): {
  isValid: boolean
  errors: string[]
  strength: 'weak' | 'medium' | 'strong'
} {
  const errors: string[] = []
  let score = 0
  
  // الحد الأدنى للطول
  if (password.length < 8) {
    errors.push('كلمة المرور يجب أن تكون 8 أحرف على الأقل')
  } else {
    score += 1
  }
  
  // وجود أحرف كبيرة
  if (!/[A-Z]/.test(password)) {
    errors.push('يجب أن تحتوي على حرف كبير واحد على الأقل')
  } else {
    score += 1
  }
  
  // وجود أحرف صغيرة
  if (!/[a-z]/.test(password)) {
    errors.push('يجب أن تحتوي على حرف صغير واحد على الأقل')
  } else {
    score += 1
  }
  
  // وجود أرقام
  if (!/\d/.test(password)) {
    errors.push('يجب أن تحتوي على رقم واحد على الأقل')
  } else {
    score += 1
  }
  
  // وجود رموز خاصة
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('يجب أن تحتوي على رمز خاص واحد على الأقل')
  } else {
    score += 1
  }
  
  // تحديد قوة كلمة المرور
  let strength: 'weak' | 'medium' | 'strong'
  if (score <= 2) {
    strength = 'weak'
  } else if (score <= 4) {
    strength = 'medium'
  } else {
    strength = 'strong'
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    strength
  }
}

/**
 * التحقق من صحة الاسم
 */
export function isValidName(name: string): boolean {
  const trimmedName = name.trim()
  
  // يجب أن يكون الاسم بين 2 و 50 حرف
  if (trimmedName.length < 2 || trimmedName.length > 50) {
    return false
  }
  
  // يجب أن يحتوي على أحرف فقط (عربية أو إنجليزية) ومسافات
  const nameRegex = /^[a-zA-Zأ-ي\s]+$/
  return nameRegex.test(trimmedName)
}

/**
 * التحقق من صحة السعر
 */
export function isValidPrice(price: number): boolean {
  return price > 0 && price <= 1000000 && Number.isFinite(price)
}

/**
 * التحقق من صحة الكمية
 */
export function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= 10000
}

/**
 * التحقق من صحة الرابط
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * التحقق من صحة العنوان
 */
export function validateAddress(address: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  const trimmedAddress = address.trim()
  
  if (trimmedAddress.length < 10) {
    errors.push('العنوان يجب أن يكون 10 أحرف على الأقل')
  }
  
  if (trimmedAddress.length > 200) {
    errors.push('العنوان يجب أن يكون أقل من 200 حرف')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * التحقق من صحة بيانات المنتج
 */
export function validateProduct(product: {
  name: string
  description: string
  price: number
  stock: number
  category: string
  imageUrl?: string
}): {
  isValid: boolean
  errors: Record<string, string[]>
} {
  const errors: Record<string, string[]> = {}
  
  // التحقق من الاسم
  if (!product.name.trim()) {
    errors.name = ['اسم المنتج مطلوب']
  } else if (product.name.trim().length < 3) {
    errors.name = ['اسم المنتج يجب أن يكون 3 أحرف على الأقل']
  } else if (product.name.trim().length > 100) {
    errors.name = ['اسم المنتج يجب أن يكون أقل من 100 حرف']
  }
  
  // التحقق من الوصف
  if (!product.description.trim()) {
    errors.description = ['وصف المنتج مطلوب']
  } else if (product.description.trim().length < 10) {
    errors.description = ['وصف المنتج يجب أن يكون 10 أحرف على الأقل']
  } else if (product.description.trim().length > 1000) {
    errors.description = ['وصف المنتج يجب أن يكون أقل من 1000 حرف']
  }
  
  // التحقق من السعر
  if (!isValidPrice(product.price)) {
    errors.price = ['السعر يجب أن يكون رقم موجب صحيح']
  }
  
  // التحقق من المخزون
  if (!isValidQuantity(product.stock)) {
    errors.stock = ['المخزون يجب أن يكون رقم صحيح موجب']
  }
  
  // التحقق من الفئة
  if (!product.category.trim()) {
    errors.category = ['فئة المنتج مطلوبة']
  }
  
  // التحقق من رابط الصورة (اختياري)
  if (product.imageUrl && !isValidUrl(product.imageUrl)) {
    errors.imageUrl = ['رابط الصورة غير صحيح']
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * التحقق من صحة بيانات التسجيل
 */
export function validateSignUpData(data: {
  email: string
  password: string
  fullName: string
  phone: string
  address: string
}): {
  isValid: boolean
  errors: Record<string, string[]>
} {
  const errors: Record<string, string[]> = {}
  
  // التحقق من البريد الإلكتروني
  if (!data.email.trim()) {
    errors.email = ['البريد الإلكتروني مطلوب']
  } else if (!isValidEmail(data.email)) {
    errors.email = ['البريد الإلكتروني غير صحيح']
  }
  
  // التحقق من كلمة المرور
  const passwordValidation = validatePassword(data.password)
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.errors
  }
  
  // التحقق من الاسم
  if (!data.fullName.trim()) {
    errors.fullName = ['الاسم الكامل مطلوب']
  } else if (!isValidName(data.fullName)) {
    errors.fullName = ['الاسم الكامل غير صحيح']
  }
  
  // التحقق من رقم الهاتف
  if (!data.phone.trim()) {
    errors.phone = ['رقم الهاتف مطلوب']
  } else if (!isValidEgyptianPhone(data.phone)) {
    errors.phone = ['رقم الهاتف غير صحيح']
  }
  
  // التحقق من العنوان
  const addressValidation = validateAddress(data.address)
  if (!addressValidation.isValid) {
    errors.address = addressValidation.errors
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * التحقق من صحة بيانات تسجيل الدخول
 */
export function validateSignInData(data: {
  email: string
  password: string
}): {
  isValid: boolean
  errors: Record<string, string[]>
} {
  const errors: Record<string, string[]> = {}
  
  // التحقق من البريد الإلكتروني
  if (!data.email.trim()) {
    errors.email = ['البريد الإلكتروني مطلوب']
  } else if (!isValidEmail(data.email)) {
    errors.email = ['البريد الإلكتروني غير صحيح']
  }
  
  // التحقق من كلمة المرور
  if (!data.password.trim()) {
    errors.password = ['كلمة المرور مطلوبة']
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * تنظيف وتطهير النص من الرموز الخطيرة
 */
export function sanitizeText(text: string): string {
  return text
    .trim()
    .replace(/[<>"'&]/g, '') // إزالة الرموز الخطيرة
    .replace(/\s+/g, ' ') // استبدال المسافات المتعددة بمسافة واحدة
}

/**
 * التحقق من أن القيمة ليست فارغة
 */
export function isNotEmpty(value: any): boolean {
  if (value === null || value === undefined) {
    return false
  }
  
  if (typeof value === 'string') {
    return value.trim().length > 0
  }
  
  if (Array.isArray(value)) {
    return value.length > 0
  }
  
  if (typeof value === 'object') {
    return Object.keys(value).length > 0
  }
  
  return true
}