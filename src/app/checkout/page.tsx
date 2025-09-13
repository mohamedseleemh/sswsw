"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft,
  CreditCard,
  Smartphone,
  Building2,
  Shield,
  Check,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  User,
  Calendar,
  Lock,
  Truck,
  Clock
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
  image: string
}

interface CustomerInfo {
  name: string
  email: string
  phone: string
  address: string
  city: string
  notes?: string
}

interface PaymentMethod {
  id: string
  name: string
  icon: any
  description: string
  fees?: number
}

const CheckoutPage = () => {
  const [orderItems] = useState<OrderItem[]>([
    {
      id: 'PROD-001',
      name: 'سيروم كيكة بفيتامين E',
      price: 350,
      quantity: 1,
      image: '/serum-product.svg'
    }
  ])

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    notes: ''
  })

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash')
  const [deliveryOption, setDeliveryOption] = useState('egypt-standard')
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [errors, setErrors] = useState<{[key: string]: string}>({})
  
  const router = useRouter()

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'cash',
      name: 'الدفع عند الاستلام',
      icon: Truck,
      description: 'ادفع نقداً عند استلام الطلب - الطريقة الوحيدة المتاحة'
    }
  ]

  const deliveryOptions = [
    {
      id: 'egypt-standard',
      name: 'التوصيل داخل مصر',
      description: '2-3 أيام عمل - متاح داخل جمهورية مصر العربية فقط',
      price: 30,
      icon: Truck
    }
  ]

  const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const selectedDelivery = deliveryOptions.find(option => option.id === deliveryOption)
  const deliveryFee = selectedDelivery?.price || 0
  const paymentFee = paymentMethods.find(method => method.id === selectedPaymentMethod)?.fees || 0
  const total = subtotal + deliveryFee + paymentFee

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!customerInfo.name.trim()) newErrors.name = 'الاسم مطلوب'
    if (!customerInfo.email.trim()) newErrors.email = 'البريد الإلكتروني مطلوب'
    if (!customerInfo.phone.trim()) newErrors.phone = 'رقم الهاتف مطلوب'
    if (!customerInfo.address.trim()) newErrors.address = 'العنوان مطلوب'
    if (!customerInfo.city.trim()) newErrors.city = 'المدينة مطلوبة'
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (customerInfo.email && !emailRegex.test(customerInfo.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح'
    }
    
    // Phone validation
    const phoneRegex = /^(\+966|0)?[5][0-9]{8}$/
    if (customerInfo.phone && !phoneRegex.test(customerInfo.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'رقم الهاتف غير صحيح'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handlePlaceOrder = async () => {
    if (!validateForm()) return
    
    setIsProcessing(true)
    
    try {
      // إرسال الطلب إلى API
      const orderData = {
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        customerEmail: customerInfo.email,
        customerAddress: customerInfo.address,
        customerCity: customerInfo.city,
        items: orderItems,
        total: total,
        paymentMethod: selectedPayment?.id || 'cash',
        notes: customerInfo.notes
      }
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        setOrderPlaced(true)
        
        // إعادة توجيه بعد 3 ثوان
        setTimeout(() => {
          router.push('/')
        }, 3000)
      } else {
        throw new Error(result.message || 'فشل في إرسال الطلب')
      }
      
    } catch (error) {
      console.error('خطأ في معالجة الطلب:', error)
      alert('حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            تم تأكيد طلبك!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            شكراً لك! سيتم التواصل معك قريباً لتأكيد التوصيل.
          </p>
          <div className="animate-spin w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            جاري إعادة التوجيه...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <Link 
              href="/"
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">
              إتمام الطلب
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Customer Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                <User className="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" />
                معلومات العميل
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الاسم الكامل *
                  </label>
                  <input
                    type="text"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.name ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="أدخل اسمك الكامل"
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    رقم الهاتف *
                  </label>
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.phone ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="05xxxxxxxx"
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    البريد الإلكتروني *
                  </label>
                  <input
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.email ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="example@email.com"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    المدينة *
                  </label>
                  <select
                    value={customerInfo.city}
                    onChange={(e) => setCustomerInfo({...customerInfo, city: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.city ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <option value="">اختر المدينة</option>
                    <option value="القاهرة">القاهرة</option>
                <option value="الإسكندرية">الإسكندرية</option>
                <option value="الجيزة">الجيزة</option>
                    <option value="مكة المكرمة">مكة المكرمة</option>
                    <option value="المدينة المنورة">المدينة المنورة</option>
                    <option value="الطائف">الطائف</option>
                    <option value="تبوك">تبوك</option>
                    <option value="الخبر">الخبر</option>
                    <option value="الأحساء">الأحساء</option>
                    <option value="القطيف">القطيف</option>
                  </select>
                  {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    العنوان التفصيلي *
                  </label>
                  <input
                    type="text"
                    value={customerInfo.address}
                    onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.address ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="الحي، الشارع، رقم المبنى"
                  />
                  {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    ملاحظات إضافية
                  </label>
                  <textarea
                    value={customerInfo.notes}
                    onChange={(e) => setCustomerInfo({...customerInfo, notes: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="أي ملاحظات خاصة بالطلب أو التوصيل"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Options */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                <Truck className="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" />
                خيارات التوصيل
              </h2>
              
              <div className="space-y-4">
                {deliveryOptions.map((option) => {
                  const Icon = option.icon
                  return (
                    <label key={option.id} className="flex items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <input
                        type="radio"
                        name="delivery"
                        value={option.id}
                        checked={deliveryOption === option.id}
                        onChange={(e) => setDeliveryOption(e.target.value)}
                        className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                      />
                      <div className="mr-3 rtl:mr-0 rtl:ml-3">
                        <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium text-gray-900 dark:text-white">{option.name}</h3>
                          <span className="font-semibold text-primary-600 dark:text-primary-400">{option.price} ريال</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                <CreditCard className="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" />
                طريقة الدفع
              </h2>
              
              <div className="space-y-4">
                {paymentMethods.map((method) => {
                  const Icon = method.icon
                  return (
                    <label key={method.id} className="flex items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={selectedPaymentMethod === method.id}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                      />
                      <div className="mr-3 rtl:mr-0 rtl:ml-3">
                        <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium text-gray-900 dark:text-white">{method.name}</h3>
                          {method.fees && (
                            <span className="text-sm text-gray-500 dark:text-gray-400">+{method.fees} ريال</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{method.description}</p>
                      </div>
                    </label>
                  )
                })}
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-start space-x-3 rtl:space-x-reverse">
                <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-300">الدفع الآمن</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-400">
                    جميع المعاملات محمية بتشفير SSL وتتم معالجتها بأمان تام
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                ملخص الطلب
              </h2>
              
              {/* Order Items */}
              <div className="space-y-4 mb-6">
                {orderItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 rtl:space-x-reverse">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 dark:from-pink-900 dark:via-purple-900 dark:to-blue-900 flex items-center justify-center">
                    <span className="text-2xl">🍰</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">الكمية: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {item.price * item.quantity} ريال
                    </span>
                  </div>
                ))}
              </div>
              
              {/* Price Breakdown */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>المجموع الفرعي</span>
                  <span>{subtotal} ريال</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>رسوم التوصيل</span>
                  <span>{deliveryFee} ريال</span>
                </div>
                {paymentFee > 0 && (
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>رسوم الدفع</span>
                    <span>{paymentFee} ريال</span>
                  </div>
                )}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                  <div className="flex justify-between text-lg font-semibold text-gray-900 dark:text-white">
                    <span>المجموع الكلي</span>
                    <span>{total} ريال</span>
                  </div>
                </div>
              </div>
              
              {/* Place Order Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={isProcessing}
                className="w-full mt-6 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white py-4 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2 rtl:space-x-reverse"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    <span>جاري المعالجة...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    <span>تأكيد الطلب</span>
                  </>
                )}
              </button>
              
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  بالنقر على "تأكيد الطلب" فإنك توافق على 
                  <Link href="/terms" className="text-primary-600 hover:text-primary-700 dark:text-primary-400">
                    الشروط والأحكام
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage