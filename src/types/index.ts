/**
 * ملف تعريف الأنواع والواجهات المستخدمة في التطبيق
 * يحتوي على جميع الأنواع المطلوبة للمنتجات، المستخدمين، الطلبات، وغيرها
 */

/**
 * واجهة المنتج - تحدد بنية بيانات المنتج في النظام
 * تستخدم في عرض المنتجات، إدارتها، وإضافتها للسلة
 */
export interface Product {
  id: string                    // معرف فريد للمنتج
  name: string                  // اسم المنتج
  price: number                 // سعر المنتج
  image: string                 // رابط صورة المنتج
  description?: string          // وصف المنتج (اختياري)
  category?: string             // فئة المنتج (اختياري)
  ingredients?: string[]        // قائمة المكونات (اختياري)
  benefits?: string[]           // فوائد المنتج (اختياري)
  inStock?: boolean             // حالة التوفر (اختياري)
}

/**
 * واجهة عنصر السلة - تحدد بنية عنصر واحد في سلة التسوق
 * ترث من Product وتضيف الكمية
 */
export interface CartItem extends Product {
  quantity: number              // الكمية المطلوبة
}

/**
 * واجهة حالة السلة - تحدد الحالة الكاملة لسلة التسوق
 * تستخدم في إدارة حالة السلة عبر التطبيق
 */
export interface CartState {
  items: CartItem[]             // قائمة العناصر في السلة
  total: number                 // المجموع الكلي للسلة
  itemCount: number             // عدد العناصر في السلة
}

/**
 * واجهة المستخدم - تحدد بنية بيانات المستخدم في النظام
 * تحتوي على المعلومات الشخصية والعناوين والتفضيلات
 */
export interface User {
  id: string                    // معرف فريد للمستخدم
  name: string                  // الاسم الكامل
  email: string                 // البريد الإلكتروني
  phone?: string                // رقم الهاتف (اختياري)
  address?: Address             // العنوان (اختياري)
  preferences?: UserPreferences // تفضيلات المستخدم (اختياري)
}

/**
 * واجهة العنوان - تحدد بنية عنوان التوصيل
 * تستخدم في حفظ وإدارة عناوين المستخدمين
 */
export interface Address {
  street: string                // اسم الشارع والرقم
  city: string                  // المدينة
  state: string                 // المنطقة/الولاية
  zipCode: string               // الرمز البريدي
  country: string               // البلد
}

/**
 * واجهة تفضيلات المستخدم - تحدد إعدادات المستخدم الشخصية
 * تستخدم في تخصيص تجربة المستخدم
 */
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system' // سمة التطبيق
  language: 'ar' | 'en'         // لغة التطبيق
  notifications: boolean        // تفعيل الإشعارات
}

/**
 * واجهة الإشعارات - تحدد بنية الإشعارات في التطبيق
 * تستخدم لعرض الرسائل والتنبيهات للمستخدم
 */
export interface Notification {
  id: string                    // معرف فريد للإشعار
  type: 'success' | 'error' | 'warning' | 'info' // نوع الإشعار
  title: string                 // عنوان الإشعار
  message: string               // نص الإشعار
  duration?: number             // مدة العرض بالميلي ثانية (اختياري)
  timestamp: Date               // وقت الإشعار
}

/**
 * واجهة الطلب - تحدد بنية طلب الشراء
 * تحتوي على تفاصيل الطلب والدفع والتوصيل
 */
export interface Order {
  id: string                    // معرف فريد للطلب
  userId: string                // معرف المستخدم
  items: CartItem[]             // عناصر الطلب
  total: number                 // المجموع الكلي
  status: OrderStatus           // حالة الطلب
  shippingAddress: Address      // عنوان التوصيل
  paymentMethod: PaymentMethod  // طريقة الدفع
  createdAt: Date              // تاريخ الإنشاء
  updatedAt: Date              // تاريخ آخر تحديث
}

/**
 * حالات الطلب - تحدد الحالات المختلفة للطلب
 */
export type OrderStatus = 
  | 'pending'                   // في الانتظار
  | 'confirmed'                 // مؤكد
  | 'processing'                // قيد التحضير
  | 'shipped'                   // تم الشحن
  | 'delivered'                 // تم التوصيل
  | 'cancelled'                 // ملغي

/**
 * طرق الدفع - تحدد الطرق المتاحة للدفع
 */
export type PaymentMethod = 
  | 'cash_on_delivery'          // الدفع عند الاستلام
  | 'credit_card'               // بطاقة ائتمانية
  | 'bank_transfer'             // تحويل بنكي
  | 'digital_wallet'            // محفظة رقمية

/**
 * واجهة نموذج التواصل - تحدد بيانات نموذج التواصل
 */
export interface ContactForm {
  name: string                  // اسم المرسل
  email: string                 // البريد الإلكتروني
  phone?: string                // رقم الهاتف (اختياري)
  message: string               // نص الرسالة
}

/**
 * واجهة نموذج الدفع - تحدد بيانات عملية الشراء
 */
export interface CheckoutForm {
  customerInfo: {               // معلومات العميل
    name: string                // الاسم
    email: string               // البريد الإلكتروني
    phone: string               // رقم الهاتف
  }
  shippingAddress: Address      // عنوان التوصيل
  paymentMethod: PaymentMethod  // طريقة الدفع
  notes?: string                // ملاحظات إضافية (اختياري)
}

/**
 * واجهة استجابة API - تحدد بنية الاستجابة من الخادم
 */
export interface ApiResponse<T = any> {
  success: boolean              // حالة نجاح العملية
  data?: T                      // البيانات المرجعة (اختياري)
  message?: string              // رسالة توضيحية (اختياري)
  error?: string                // رسالة خطأ (اختياري)
}

/**
 * واجهة الاستجابة المقسمة - للبيانات المقسمة على صفحات
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {                 // معلومات التقسيم
    page: number                // رقم الصفحة الحالية
    limit: number               // عدد العناصر في الصفحة
    total: number               // العدد الكلي للعناصر
    totalPages: number          // العدد الكلي للصفحات
  }
}

/**
 * واجهة خصائص المكونات الأساسية
 */
export interface ComponentProps {
  className?: string            // فئة CSS إضافية (اختياري)
  children?: React.ReactNode    // المحتوى الفرعي (اختياري)
}

/**
 * واجهة خصائص مكون الزر
 */
export interface ButtonProps extends ComponentProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' // نوع الزر
  size?: 'sm' | 'md' | 'lg'     // حجم الزر
  disabled?: boolean            // حالة التعطيل (اختياري)
  loading?: boolean             // حالة التحميل (اختياري)
  onClick?: () => void          // دالة النقر (اختياري)
}

/**
 * واجهة خصائص مكون النافذة المنبثقة
 */
export interface ModalProps extends ComponentProps {
  isOpen: boolean               // حالة فتح النافذة
  onClose: () => void           // دالة إغلاق النافذة
  title?: string                // عنوان النافذة (اختياري)
}

/**
 * واجهة حدث التحليلات - لتتبع أحداث المستخدم
 */
export interface AnalyticsEvent {
  name: string                  // اسم الحدث
  properties?: Record<string, any> // خصائص إضافية للحدث (اختياري)
  timestamp: Date               // وقت الحدث
}

/**
 * واجهة عرض الصفحة - لتتبع زيارات الصفحات
 */
export interface PageView {
  page: string                  // اسم الصفحة
  referrer?: string             // المصدر المرجعي (اختياري)
  timestamp: Date               // وقت الزيارة
}