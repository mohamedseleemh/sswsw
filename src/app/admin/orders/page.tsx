"use client"

import { useState, useEffect, memo, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import Link from 'next/link'

interface OrderDetail {
  id: string
  customerName: string
  customerPhone: string
  customerEmail: string
  customerAddress: string
  product: string
  quantity: number
  price: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
  orderDate: string
  deliveryDate?: string
  notes?: string
  paymentMethod: 'cash' | 'card' | 'transfer'
  paymentStatus: 'pending' | 'paid' | 'refunded'
}

/**
 * مكون إدارة الطلبات
 * يوفر واجهة شاملة لعرض وإدارة جميع طلبات العملاء
 */
const OrdersManagement = memo(() => {
  const [orders, setOrders] = useState<OrderDetail[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  // Load orders from API
  useEffect(() => {
    const loadOrders = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/orders')
        const data = await response.json()
        
        if (data.success) {
          // Transform API data to match OrderDetail interface
          const transformedOrders = data.orders.map((order: any) => ({
            id: order.id,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            customerEmail: order.customerEmail,
            customerAddress: `${order.customerAddress}, ${order.customerCity}`,
            product: order.items.map((item: any) => item.name).join(', '),
            quantity: order.items.reduce((sum: number, item: any) => sum + item.quantity, 0),
            price: order.items[0]?.price || 0,
            total: order.total,
            status: order.status,
            orderDate: order.orderDate,
            deliveryDate: order.deliveryDate,
            notes: order.notes,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus
          }))
          setOrders(transformedOrders)
        }
      } catch (error) {
        console.error('خطأ في تحميل الطلبات:', error)
        // Keep demo data as fallback
        setOrders([
          {
            id: 'ORD-001',
            customerName: 'سارة أحمد محمد',
            customerPhone: '+966501234567',
            customerEmail: 'sara.ahmed@email.com',
            customerAddress: 'القاهرة، مدينة نصر، شارع مصطفى النحاس',
            product: 'كيكة سندرين الكلاسيكية',
            quantity: 1,
            price: 299,
            total: 299,
            status: 'pending',
            orderDate: '2024-01-15T10:30:00',
            notes: 'يرجى التوصيل في المساء',
            paymentMethod: 'cash',
            paymentStatus: 'pending'
          },
    {
      id: 'ORD-002',
      customerName: 'محمد علي الأحمد',
      customerPhone: '+966507654321',
      customerEmail: 'mohammed.ali@email.com',
      customerAddress: 'الإسكندرية، سيدي جابر، شارع الجيش',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 2,
      price: 299,
      total: 598,
      status: 'confirmed',
      orderDate: '2024-01-14T14:20:00',
      deliveryDate: '2024-01-16',
      paymentMethod: 'card',
      paymentStatus: 'paid'
    },
    {
      id: 'ORD-003',
      customerName: 'فاطمة خالد السعد',
      customerPhone: '+966509876543',
      customerEmail: 'fatima.khalid@email.com',
      customerAddress: 'الجيزة، المهندسين، شارع جامعة الدول العربية',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 1,
      price: 299,
      total: 299,
      status: 'delivered',
      orderDate: '2024-01-13T09:15:00',
      deliveryDate: '2024-01-14',
      paymentMethod: 'transfer',
      paymentStatus: 'paid'
    },
    {
      id: 'ORD-004',
      customerName: 'أحمد محمد الزهراني',
      customerPhone: '+966502468135',
      customerEmail: 'ahmed.mohammed@email.com',
      customerAddress: 'مكة المكرمة، حي العزيزية، شارع إبراهيم الخليل',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 3,
      price: 299,
      total: 897,
      status: 'preparing',
      orderDate: '2024-01-15T16:45:00',
      deliveryDate: '2024-01-17',
      notes: 'طلب عاجل لحفل زفاف',
      paymentMethod: 'card',
      paymentStatus: 'paid'
    }
  ])
      } finally {
        setIsLoading(false)
      }
    }

    loadOrders()
  }, [])

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null)
  const [showOrderDetails, setShowOrderDetails] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // التحقق من تسجيل الدخول
    const authStatus = localStorage.getItem('adminAuth')
    if (!authStatus || authStatus !== 'true') {
      router.push('/admin/login')
    }
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'preparing': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'shipped': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'في الانتظار'
      case 'confirmed': return 'مؤكد'
      case 'preparing': return 'قيد التحضير'
      case 'shipped': return 'تم الشحن'
      case 'delivered': return 'تم التوصيل'
      case 'cancelled': return 'ملغي'
      default: return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />
      case 'confirmed': return <CheckCircle className="w-4 h-4" />
      case 'preparing': return <Package className="w-4 h-4" />
      case 'shipped': return <Truck className="w-4 h-4" />
      case 'delivered': return <CheckCircle className="w-4 h-4" />
      case 'cancelled': return <XCircle className="w-4 h-4" />
      default: return <AlertCircle className="w-4 h-4" />
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'refunded': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const getPaymentStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'في الانتظار'
      case 'paid': return 'مدفوع'
      case 'refunded': return 'مسترد'
      default: return status
    }
  }

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'cash': return 'نقداً عند التوصيل'
      case 'card': return 'بطاقة ائتمانية'
      case 'transfer': return 'تحويل بنكي'
      default: return method
    }
  }

  // تصفية الطلبات مع useMemo لتحسين الأداء
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.customerPhone.includes(searchTerm)
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [orders, searchTerm, statusFilter])

  // تحديث حالة الطلب مع useCallback لتحسين الأداء
  const updateOrderStatus = useCallback((orderId: string, newStatus: string) => {
    setOrders(prevOrders => prevOrders.map(order => 
      order.id === orderId 
        ? { ...order, status: newStatus as any }
        : order
    ))
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <Link 
                href="/admin/dashboard"
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">
                إدارة الطلبات
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="البحث بالاسم، رقم الطلب، أو رقم الهاتف..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-4 pr-12 rtl:pl-12 rtl:pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>
            
            {/* Status Filter */}
            <div className="lg:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">جميع الحالات</option>
                <option value="pending">في الانتظار</option>
                <option value="confirmed">مؤكد</option>
                <option value="preparing">قيد التحضير</option>
                <option value="shipped">تم الشحن</option>
                <option value="delivered">تم التوصيل</option>
                <option value="cancelled">ملغي</option>
              </select>
            </div>
            
            {/* Export Button */}
            <button className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors flex items-center space-x-2 rtl:space-x-reverse">
              <Download className="w-5 h-5" />
              <span>تصدير</span>
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    رقم الطلب
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    العميل
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    المنتج
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    المجموع
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    حالة الطلب
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    حالة الدفع
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    التاريخ
                  </th>
                  <th className="px-6 py-4 text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {order.id}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-gray-500 dark:text-gray-400">{order.customerPhone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        <div>{order.product}</div>
                        <div className="text-gray-500 dark:text-gray-400">الكمية: {order.quantity}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">
                      {order.total} ريال
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="mr-1 rtl:mr-0 rtl:ml-1">{getStatusText(order.status)}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(order.paymentStatus)}`}>
                        {getPaymentStatusText(order.paymentStatus)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {formatDate(order.orderDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <button 
                          onClick={() => {
                            setSelectedOrder(order)
                            setShowOrderDetails(true)
                          }}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                          title="عرض التفاصيل"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1" title="تعديل">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1" title="حذف">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Details Modal */}
        {showOrderDetails && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    تفاصيل الطلب {selectedOrder.id}
                  </h3>
                  <button 
                    onClick={() => setShowOrderDetails(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Customer Info */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">معلومات العميل</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 rtl:space-x-reverse">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                        <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">رقم الهاتف</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedOrder.customerPhone}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 rtl:space-x-reverse">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                        <Mail className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">البريد الإلكتروني</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedOrder.customerEmail}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-start space-x-3 rtl:space-x-reverse">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mt-1">
                      <MapPin className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">عنوان التوصيل</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedOrder.customerAddress}</p>
                    </div>
                  </div>
                </div>

                {/* Order Info */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">تفاصيل الطلب</h4>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">المنتج</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedOrder.product}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">الكمية</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedOrder.quantity}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">السعر للقطعة</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedOrder.price} ريال</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">المجموع</p>
                        <p className="font-bold text-lg text-gray-900 dark:text-white">{selectedOrder.total} ريال</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Info */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">معلومات الدفع</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">طريقة الدفع</p>
                      <p className="font-medium text-gray-900 dark:text-white">{getPaymentMethodText(selectedOrder.paymentMethod)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">حالة الدفع</p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(selectedOrder.paymentStatus)}`}>
                        {getPaymentStatusText(selectedOrder.paymentStatus)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Update */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">تحديث حالة الطلب</h4>
                  <div className="flex flex-wrap gap-2">
                    {['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'].map((status) => (
                      <button
                        key={status}
                        onClick={() => updateOrderStatus(selectedOrder.id, status)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedOrder.status === status
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                      >
                        {getStatusText(status)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">ملاحظات</h4>
                    <p className="text-gray-700 dark:text-gray-300 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                      {selectedOrder.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// تصدير المكون مع تحسين الأداء
OrdersManagement.displayName = 'OrdersManagement'
export default OrdersManagement