"use client"

import { useState, useCallback, memo, useEffect, useMemo } from 'react'
import { Eye, Edit, Trash2, Search, Filter, Download, Package, Clock, CheckCircle, XCircle, RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/Dialog'
import { databaseService } from '../../services/database'

interface Order {
  id: string
  customerName: string
  product: string
  quantity: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled'
  date: string
  customerPhone?: string
  customerAddress?: string
  notes?: string
}

interface OrderManagerProps {
  orders: Order[]
  onOrderUpdate?: (orders: Order[]) => void
}

interface OrderState {
  orders: Order[]
  isLoading: boolean
  error: string | null
  lastUpdated: number | null
  syncStatus: 'idle' | 'syncing' | 'error'
}

/**
 * مكون إدارة الطلبات المحسن مع التزامن الفوري
 * يوفر واجهة شاملة لعرض وإدارة الطلبات مع التحديث التلقائي
 */
const OrderManager = memo(({ orders: initialOrders, onOrderUpdate }: OrderManagerProps) => {
  const [orderState, setOrderState] = useState<OrderState>({
    orders: initialOrders,
    isLoading: false,
    error: null,
    lastUpdated: Date.now(),
    syncStatus: 'idle'
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | Order['status']>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<NodeJS.Timeout | null>(null)

  // تحديث الطلبات من الخادم
  const refreshOrders = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setOrderState(prev => ({ ...prev, isLoading: true, syncStatus: 'syncing' }))
      }
      
      const freshOrders = await databaseService.getOrders()
      
      setOrderState(prev => ({
        ...prev,
        orders: freshOrders,
        isLoading: false,
        error: null,
        lastUpdated: Date.now(),
        syncStatus: 'idle'
      }))
      
      onOrderUpdate?.(freshOrders)
    } catch (error) {
      console.error('خطأ في تحديث الطلبات:', error)
      setOrderState(prev => ({
        ...prev,
        isLoading: false,
        error: 'فشل في تحديث الطلبات',
        syncStatus: 'error'
      }))
    }
  }, [onOrderUpdate])

  // بدء التحديث التلقائي
  const startAutoRefresh = useCallback(() => {
    if (autoRefreshInterval) {
      clearInterval(autoRefreshInterval)
    }
    
    const interval = setInterval(() => {
      refreshOrders(false)
    }, 30000) // كل 30 ثانية
    
    setAutoRefreshInterval(interval)
  }, [refreshOrders, autoRefreshInterval])

  // إيقاف التحديث التلقائي
  const stopAutoRefresh = useCallback(() => {
    if (autoRefreshInterval) {
      clearInterval(autoRefreshInterval)
      setAutoRefreshInterval(null)
    }
  }, [autoRefreshInterval])

  // تأثير التحديث التلقائي
  useEffect(() => {
    startAutoRefresh()
    
    return () => {
      stopAutoRefresh()
    }
  }, [startAutoRefresh, stopAutoRefresh])

  // تحديث الطلبات عند تغيير البيانات الخارجية
  useEffect(() => {
    if (initialOrders !== orderState.orders) {
      setOrderState(prev => ({
        ...prev,
        orders: initialOrders,
        lastUpdated: Date.now()
      }))
    }
  }, [initialOrders, orderState.orders])

  // تصفية الطلبات مع useMemo للأداء
  const filteredOrders = useMemo(() => {
    return orderState.orders.filter(order => {
      const matchesSearch = 
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.includes(searchTerm)
      
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter
      
      return matchesSearch && matchesStatus
    })
  }, [orderState.orders, searchTerm, statusFilter])

  // تحديث حالة الطلب مع التزامن
  const updateOrderStatus = useCallback(async (orderId: string, newStatus: Order['status']) => {
    try {
      setOrderState(prev => ({ ...prev, syncStatus: 'syncing' }))
      
      // تحديث محلي فوري
      const updatedOrders = orderState.orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      )
      
      setOrderState(prev => ({
        ...prev,
        orders: updatedOrders,
        lastUpdated: Date.now()
      }))
      
      // تحديث على الخادم
      await databaseService.updateOrder(orderId, { status: newStatus })
      
      setOrderState(prev => ({ ...prev, syncStatus: 'idle', error: null }))
      onOrderUpdate?.(updatedOrders)
      
      // تحديث من الخادم للتأكد من التزامن
      setTimeout(() => refreshOrders(false), 1000)
      
    } catch (error) {
      console.error('خطأ في تحديث حالة الطلب:', error)
      setOrderState(prev => ({
        ...prev,
        syncStatus: 'error',
        error: 'فشل في تحديث حالة الطلب'
      }))
      
      // إعادة تحميل البيانات في حالة الفشل
      refreshOrders(false)
    }
  }, [orderState.orders, onOrderUpdate, refreshOrders])

  // حذف طلب مع التزامن
  const deleteOrder = useCallback(async (orderId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
      return
    }
    
    try {
      setOrderState(prev => ({ ...prev, syncStatus: 'syncing' }))
      
      // حذف محلي فوري
      const updatedOrders = orderState.orders.filter(order => order.id !== orderId)
      
      setOrderState(prev => ({
        ...prev,
        orders: updatedOrders,
        lastUpdated: Date.now()
      }))
      
      // حذف من الخادم
      await databaseService.deleteOrder(orderId)
      
      setOrderState(prev => ({ ...prev, syncStatus: 'idle', error: null }))
      onOrderUpdate?.(updatedOrders)
      
    } catch (error) {
      console.error('خطأ في حذف الطلب:', error)
      setOrderState(prev => ({
        ...prev,
        syncStatus: 'error',
        error: 'فشل في حذف الطلب'
      }))
      
      // إعادة تحميل البيانات في حالة الفشل
      refreshOrders(false)
    }
  }, [orderState.orders, onOrderUpdate, refreshOrders])

  // عرض تفاصيل الطلب
  const viewOrderDetails = useCallback((order: Order) => {
    setSelectedOrder(order)
    setIsDetailsOpen(true)
  }, [])

  // الحصول على لون الحالة
  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'preparing': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  // الحصول على نص الحالة
  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'في الانتظار'
      case 'confirmed': return 'مؤكد'
      case 'preparing': return 'قيد التحضير'
      case 'delivered': return 'تم التوصيل'
      case 'cancelled': return 'ملغي'
      default: return status
    }
  }

  // الحصول على أيقونة الحالة
  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />
      case 'confirmed': return <CheckCircle className="w-4 h-4" />
      case 'preparing': return <Package className="w-4 h-4" />
      case 'delivered': return <CheckCircle className="w-4 h-4" />
      case 'cancelled': return <XCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  // إحصائيات الطلبات مع useMemo للأداء
  const orderStats = useMemo(() => ({
    total: orderState.orders.length,
    pending: orderState.orders.filter(o => o.status === 'pending').length,
    confirmed: orderState.orders.filter(o => o.status === 'confirmed').length,
    preparing: orderState.orders.filter(o => o.status === 'preparing').length,
    delivered: orderState.orders.filter(o => o.status === 'delivered').length,
    cancelled: orderState.orders.filter(o => o.status === 'cancelled').length
  }), [orderState.orders])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            إدارة الطلبات
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            عرض وإدارة جميع طلبات العملاء
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => refreshOrders(true)}
            disabled={orderState.isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${orderState.isLoading ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            تصدير
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            تصفية
          </Button>
        </div>
      </div>

      {/* Status Bar */}
      {(orderState.syncStatus === 'syncing' || orderState.error) && (
        <div className="mb-4">
          {orderState.syncStatus === 'syncing' && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-sm text-blue-800 dark:text-blue-200">جاري تحديث الطلبات...</span>
                <span className="text-xs text-blue-600 dark:text-blue-400">
                  آخر تحديث: {orderState.lastUpdated ? new Date(orderState.lastUpdated).toLocaleTimeString('ar-SA') : 'لم يتم التحديث بعد'}
                </span>
              </div>
            </div>
          )}
          
          {orderState.error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-red-800 dark:text-red-200">{orderState.error}</span>
                </div>
                <button
                  onClick={() => setOrderState(prev => ({ ...prev, error: null }))}
                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{orderStats.total}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">إجمالي الطلبات</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-yellow-600">{orderStats.pending}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">في الانتظار</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-blue-600">{orderStats.confirmed}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">مؤكدة</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-orange-600">{orderStats.preparing}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">قيد التحضير</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-green-600">{orderStats.delivered}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">مكتملة</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-red-600">{orderStats.cancelled}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">ملغية</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="البحث في الطلبات (رقم الطلب، اسم العميل، المنتج)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="all">جميع الحالات</option>
          <option value="pending">في الانتظار</option>
          <option value="confirmed">مؤكدة</option>
          <option value="preparing">قيد التحضير</option>
          <option value="delivered">مكتملة</option>
          <option value="cancelled">ملغية</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  رقم الطلب
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  العميل
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  المنتج
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  الكمية
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  المجموع
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  الحالة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  التاريخ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    #{order.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {order.customerName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {order.product}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {order.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">
                    {order.total.toLocaleString('ar-SA')} ريال
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {order.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => viewOrderDetails(order)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <StatusUpdateDropdown
                        currentStatus={order.status}
                        onStatusChange={(newStatus) => updateOrderStatus(order.id, newStatus)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteOrder(order.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            {searchTerm || statusFilter !== 'all' 
              ? 'لا توجد طلبات تطابق البحث'
              : 'لا توجد طلبات بعد'}
          </p>
        </div>
      )}

      {/* Order Details Dialog */}
      {selectedOrder && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>تفاصيل الطلب #{selectedOrder.id}</DialogTitle>
            </DialogHeader>
            <OrderDetails order={selectedOrder} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
})

// مكون تحديث الحالة
const StatusUpdateDropdown = memo(({ currentStatus, onStatusChange }: {
  currentStatus: Order['status']
  onStatusChange: (status: Order['status']) => void
}) => {
  const statuses: { value: Order['status'], label: string, color: string }[] = [
    { value: 'pending', label: 'في الانتظار', color: 'text-yellow-600' },
    { value: 'confirmed', label: 'مؤكد', color: 'text-blue-600' },
    { value: 'preparing', label: 'قيد التحضير', color: 'text-orange-600' },
    { value: 'delivered', label: 'تم التوصيل', color: 'text-green-600' },
    { value: 'cancelled', label: 'ملغي', color: 'text-red-600' }
  ]

  return (
    <select
      value={currentStatus}
      onChange={(e) => onStatusChange(e.target.value as Order['status'])}
      className="text-xs px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
    >
      {statuses.map((status) => (
        <option key={status.value} value={status.value}>
          {status.label}
        </option>
      ))}
    </select>
  )
})

// مكون تفاصيل الطلب
const OrderDetails = memo(({ order }: { order: Order }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">معلومات الطلب</h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">رقم الطلب:</span>
              <span className="text-sm text-gray-900 dark:text-white mr-2">#{order.id}</span>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">التاريخ:</span>
              <span className="text-sm text-gray-900 dark:text-white mr-2">{order.date}</span>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">الحالة:</span>
              <span className="text-sm text-gray-900 dark:text-white mr-2">{order.status}</span>
            </div>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">معلومات العميل</h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">الاسم:</span>
              <span className="text-sm text-gray-900 dark:text-white mr-2">{order.customerName}</span>
            </div>
            {order.customerPhone && (
              <div>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">الهاتف:</span>
                <span className="text-sm text-gray-900 dark:text-white mr-2">{order.customerPhone}</span>
              </div>
            )}
            {order.customerAddress && (
              <div>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">العنوان:</span>
                <span className="text-sm text-gray-900 dark:text-white mr-2">{order.customerAddress}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">تفاصيل المنتج</h3>
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">{order.product}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">الكمية: {order.quantity}</div>
            </div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {order.total.toLocaleString('ar-SA')} ريال
            </div>
          </div>
        </div>
      </div>
      
      {order.notes && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">ملاحظات</h3>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-900 dark:text-white">{order.notes}</p>
          </div>
        </div>
      )}
    </div>
  )
})

OrderManager.displayName = 'OrderManager'
StatusUpdateDropdown.displayName = 'StatusUpdateDropdown'
OrderDetails.displayName = 'OrderDetails'

export default OrderManager
export type { Order }