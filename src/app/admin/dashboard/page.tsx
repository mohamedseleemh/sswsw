"use client"

import { useState, useEffect, memo, useCallback, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { 
  BarChart3, 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  Calendar, 
  Eye, 
  Edit, 
  Trash2, 
  Plus,
  LogOut,
  Moon,
  Sun,
  Bell,
  Search,
  Filter,
  Download,
  AlertCircle,
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react'
import { useTheme } from 'next-themes'
import ProductManager from '../../../components/admin/ProductManager'
import OrderManager from '../../../components/admin/OrderManager'
import AnalyticsDashboard from '../../../components/admin/AnalyticsDashboard'
import { databaseService, Product, Order, AnalyticsData } from '@/services/database'
import { authService } from '@/services/auth'

interface Order {
  id: string
  customerName: string
  product: string
  quantity: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'delivered'
  date: string
}

interface Product {
  id: string
  name: string
  price: number
  stock: number
  sales: number
  status: 'active' | 'inactive'
}

// نظام إدارة الحالة المتقدم للتزامن الفوري
interface DashboardState {
  orders: Order[]
  products: Product[]
  analytics: AnalyticsData | null
  lastUpdated: number
  isOnline: boolean
  syncStatus: 'idle' | 'syncing' | 'error'
}

/**
 * مكون لوحة التحكم الرئيسية للإدارة المحسن
 * يوفر تزامن فوري وإدارة حالة متقدمة مع تحديث تلقائي
 */
const AdminDashboard = memo(() => {
  const [user, setUser] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  // حالة لوحة التحكم المتقدمة
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    orders: [],
    products: [],
    analytics: null,
    lastUpdated: 0,
    isOnline: navigator.onLine,
    syncStatus: 'idle'
  })

  // مراجع للتحديث التلقائي
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastSyncRef = useRef<number>(0)

  // تحميل البيانات مع نظام التزامن المتقدم
  const loadData = useCallback(async (forceRefresh = false) => {
    const now = Date.now()
    
    // تجنب التحديث المتكرر (أقل من 5 ثوان)
    if (!forceRefresh && now - lastSyncRef.current < 5000) {
      return
    }
    
    try {
      setDashboardState(prev => ({ ...prev, syncStatus: 'syncing' }))
      setError(null)
      
      const [ordersData, productsData, analyticsData] = await Promise.all([
        databaseService.getOrders(),
        databaseService.getProducts(),
        databaseService.getAnalytics()
      ])
      
      setDashboardState(prev => ({
        ...prev,
        orders: ordersData,
        products: productsData,
        analytics: analyticsData,
        lastUpdated: now,
        syncStatus: 'idle'
      }))
      
      lastSyncRef.current = now
      
      // إعادة تعيين مؤقت إعادة المحاولة
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current)
        retryTimeoutRef.current = null
      }
      
    } catch (err) {
      console.error('خطأ في تحميل البيانات:', err)
      setError('فشل في تحميل البيانات. سيتم إعادة المحاولة تلقائياً.')
      setDashboardState(prev => ({ ...prev, syncStatus: 'error' }))
      
      // إعادة المحاولة التلقائية
      if (!retryTimeoutRef.current) {
        retryTimeoutRef.current = setTimeout(() => {
          loadData(true)
        }, 10000) // إعادة المحاولة بعد 10 ثوان
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // مراقبة حالة الاتصال
  const handleOnlineStatus = useCallback(() => {
    const isOnline = navigator.onLine
    setDashboardState(prev => ({ ...prev, isOnline }))
    
    if (isOnline) {
      // تحديث فوري عند العودة للاتصال
      loadData(true)
    }
  }, [loadData])

  // تحديث البيانات بشكل تلقائي
  const startAutoRefresh = useCallback(() => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current)
    }
    
    refreshIntervalRef.current = setInterval(() => {
      if (dashboardState.isOnline && dashboardState.syncStatus !== 'syncing') {
        loadData()
      }
    }, 30000) // تحديث كل 30 ثانية
  }, [loadData, dashboardState.isOnline, dashboardState.syncStatus])

  // إيقاف التحديث التلقائي
  const stopAutoRefresh = useCallback(() => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current)
      refreshIntervalRef.current = null
    }
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }
  }, [])

  // تحديث الطلب مع التزامن الفوري
  const handleOrderUpdate = useCallback(async (updatedOrder: Order) => {
    try {
      const updatedOrders = dashboardState.orders.map(order => 
        order.id === updatedOrder.id ? updatedOrder : order
      )
      
      setDashboardState(prev => ({ 
        ...prev, 
        orders: updatedOrders,
        lastUpdated: Date.now()
      }))
      
      // تحديث قاعدة البيانات في الخلفية
      await databaseService.updateOrder(updatedOrder.id, updatedOrder)
      
      // تحديث التحليلات
      const analyticsData = await databaseService.getAnalytics()
      setDashboardState(prev => ({ ...prev, analytics: analyticsData }))
      
    } catch (err) {
      console.error('خطأ في تحديث الطلب:', err)
      setError('فشل في تحديث الطلب')
      // إعادة تحميل البيانات في حالة الفشل
      loadData(true)
    }
  }, [dashboardState.orders, loadData])

  // تحديث المنتج مع التزامن الفوري
  const handleProductUpdate = useCallback(async (updatedProduct: Product) => {
    try {
      const updatedProducts = dashboardState.products.map(product => 
        product.id === updatedProduct.id ? updatedProduct : product
      )
      
      setDashboardState(prev => ({ 
        ...prev, 
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      // تحديث قاعدة البيانات في الخلفية
      await databaseService.updateProduct(updatedProduct.id, updatedProduct)
      
      // تحديث التحليلات
      const analyticsData = await databaseService.getAnalytics()
      setDashboardState(prev => ({ ...prev, analytics: analyticsData }))
      
    } catch (err) {
      console.error('خطأ في تحديث المنتج:', err)
      setError('فشل في تحديث المنتج')
      // إعادة تحميل البيانات في حالة الفشل
      loadData(true)
    }
  }, [dashboardState.products, loadData])

  // إنشاء منتج جديد
  const handleProductCreate = useCallback(async (newProduct: Omit<Product, 'id'>) => {
    try {
      const createdProduct = await databaseService.createProduct(newProduct)
      const updatedProducts = [...dashboardState.products, createdProduct]
      
      setDashboardState(prev => ({ 
        ...prev, 
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      // تحديث التحليلات
      const analyticsData = await databaseService.getAnalytics()
      setDashboardState(prev => ({ ...prev, analytics: analyticsData }))
      
    } catch (err) {
      console.error('خطأ في إنشاء المنتج:', err)
      setError('فشل في إنشاء المنتج')
    }
  }, [dashboardState.products])

  // حذف منتج
  const handleProductDelete = useCallback(async (productId: string) => {
    try {
      await databaseService.deleteProduct(productId)
      const updatedProducts = dashboardState.products.filter(p => p.id !== productId)
      
      setDashboardState(prev => ({ 
        ...prev, 
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      // تحديث التحليلات
      const analyticsData = await databaseService.getAnalytics()
      setDashboardState(prev => ({ ...prev, analytics: analyticsData }))
      
    } catch (err) {
      console.error('خطأ في حذف المنتج:', err)
      setError('فشل في حذف المنتج')
    }
  }, [dashboardState.products])

  // البيانات التجريبية الاحتياطية (في حالة فشل قاعدة البيانات)
  const fallbackOrders: Order[] = [
    {
      id: '001',
      customerName: 'سارة أحمد',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 1,
      total: 299,
      status: 'pending',
      date: '2024-01-15'
    },
    {
      id: '002',
      customerName: 'محمد علي',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 2,
      total: 598,
      status: 'confirmed',
      date: '2024-01-14'
    },
    {
      id: '003',
      customerName: 'فاطمة خالد',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 1,
      total: 299,
      status: 'delivered',
      date: '2024-01-13'
    },
    {
      id: '004',
      customerName: 'أحمد محمود',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 3,
      total: 897,
      status: 'preparing',
      date: '2024-01-12'
    },
    {
      id: '005',
      customerName: 'نورا سالم',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 1,
      total: 299,
      status: 'delivered',
      date: '2024-01-11'
    },
    {
      id: '006',
      customerName: 'خالد عبدالله',
      product: 'كيكة سندرين الكلاسيكية',
      quantity: 2,
      total: 598,
      status: 'delivered',
      date: '2024-01-10'
    }
  ]

  // التحقق من المصادقة وتهيئة النظام
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = authService.getUser()
        if (!currentUser || !authService.isAuthenticated()) {
          router.push('/admin/login')
          return
        }
        
        setUser(currentUser)
        await loadData(true)
        
        // بدء التحديث التلقائي
        startAutoRefresh()
        
      } catch (err) {
        console.error('خطأ في التحقق من المصادقة:', err)
        router.push('/admin/login')
      }
    }
    
    checkAuth()
    
    // مراقبة حالة الاتصال
    window.addEventListener('online', handleOnlineStatus)
    window.addEventListener('offline', handleOnlineStatus)
    
    // تنظيف الموارد عند إلغاء التحميل
    return () => {
      stopAutoRefresh()
      window.removeEventListener('online', handleOnlineStatus)
      window.removeEventListener('offline', handleOnlineStatus)
    }
  }, [router, loadData, startAutoRefresh, stopAutoRefresh, handleOnlineStatus])

  // مراقبة تغييرات حالة التزامن لبدء/إيقاف التحديث التلقائي
  useEffect(() => {
    if (user && dashboardState.isOnline) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
  }, [user, dashboardState.isOnline, startAutoRefresh, stopAutoRefresh])

  // معالج تسجيل الخروج مع useCallback لتحسين الأداء
  const handleLogout = useCallback(async () => {
    try {
      stopAutoRefresh()
      // استخدام خدمة المصادقة الجديدة لتسجيل الخروج
      await authService.logout()
    } catch (error) {
      console.error('خطأ في تسجيل الخروج:', error)
    } finally {
      // إعادة توجيه إلى صفحة تسجيل الدخول
      router.push('/admin/login')
    }
  }, [router, stopAutoRefresh])

  // تحديث يدوي
  const handleManualRefresh = useCallback(() => {
    loadData(true)
  }, [loadData])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'preparing': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'في الانتظار'
      case 'confirmed': return 'مؤكد'
      case 'preparing': return 'قيد التحضير'
      case 'delivered': return 'تم التوصيل'
      default: return status
    }
  }

  // حساب الإحصائيات الديناميكية
  const stats = useMemo(() => {
    const totalRevenue = dashboardState.orders.reduce((sum, order) => sum + order.total, 0)
    const pendingOrders = dashboardState.orders.filter(order => order.status === 'pending').length
    const deliveredOrders = dashboardState.orders.filter(order => order.status === 'delivered').length
    const activeProducts = dashboardState.products.filter(product => product.status === 'active').length
    
    return [
      {
        title: 'إجمالي الطلبات',
        value: dashboardState.orders.length.toString(),
        icon: <ShoppingCart className="w-6 h-6" />,
        color: 'bg-blue-500',
        change: '+12%',
        description: `${pendingOrders} في الانتظار`
      },
      {
        title: 'إجمالي المبيعات',
        value: `${totalRevenue.toLocaleString('ar-SA')} ريال`,
        icon: <TrendingUp className="w-6 h-6" />,
        color: 'bg-green-500',
        change: '+8%',
        description: `${deliveredOrders} طلب مكتمل`
      },
      {
        title: 'المنتجات النشطة',
        value: activeProducts.toString(),
        icon: <Package className="w-6 h-6" />,
        color: 'bg-purple-500',
        change: '0%',
        description: `من أصل ${dashboardState.products.length} منتج`
      },
      {
        title: 'معدل النجاح',
        value: `${Math.round((deliveredOrders / dashboardState.orders.length) * 100)}%`,
        icon: <Users className="w-6 h-6" />,
        color: 'bg-orange-500',
        change: '+5%',
        description: 'نسبة الطلبات المكتملة'
      }
    ]
  }, [dashboardState.orders, dashboardState.products])

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">جاري تحميل البيانات...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <AlertCircle className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button 
            onClick={loadData}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">
                Sendreen Beauty Admin
              </h1>
            </div>
            
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              
              <button
                onClick={handleManualRefresh}
                disabled={dashboardState.syncStatus === 'syncing'}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
                title="تحديث البيانات"
              >
                <RefreshCw className={`w-5 h-5 ${dashboardState.syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              </button>
              
              <div className="p-2 text-gray-400" title={dashboardState.isOnline ? 'متصل' : 'غير متصل'}>
                {dashboardState.isOnline ? <Wifi className="w-5 h-5 text-green-500" /> : <WifiOff className="w-5 h-5 text-red-500" />}
              </div>
              
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <div className="text-right rtl:text-left">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    مرحباً، {user?.username || 'المستخدم'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.role === 'super_admin' ? 'مدير عام' : 
                     user?.role === 'manager' ? 'مدير' : 
                     user?.role === 'editor' ? 'محرر' : 'مستخدم'}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 rtl:space-x-reverse">
            {[
              { id: 'overview', label: 'نظرة عامة', icon: <BarChart3 className="w-4 h-4" /> },
              { id: 'orders', label: 'الطلبات', icon: <ShoppingCart className="w-4 h-4" /> },
              { id: 'products', label: 'المنتجات', icon: <Package className="w-4 h-4" /> },
              { id: 'analytics', label: 'التحليلات', icon: <TrendingUp className="w-4 h-4" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 rtl:space-x-reverse px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                        {stat.value}
                      </p>
                      <div className="mt-2 space-y-1">
                        <p className="text-sm text-green-600 dark:text-green-400">
                          {stat.change} من الشهر الماضي
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {stat.description}
                        </p>
                      </div>
                    </div>
                    <div className={`${stat.color} p-3 rounded-lg text-white shadow-lg`}>
                      {stat.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  الطلبات الأخيرة
                </h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {dashboardState.orders.slice(0, 3).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                          <ShoppingCart className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {order.customerName}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {order.product}
                          </p>
                        </div>
                      </div>
                      <div className="text-right rtl:text-left">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {order.total} ريال
                        </p>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Status Bar */}
        {(dashboardState.syncStatus === 'syncing' || error) && (
          <div className="mb-6">
            {dashboardState.syncStatus === 'syncing' && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                  <span className="text-blue-800 dark:text-blue-200">جاري تحديث البيانات...</span>
                  <span className="text-sm text-blue-600 dark:text-blue-400">
                    آخر تحديث: {dashboardState.lastUpdated ? new Date(dashboardState.lastUpdated).toLocaleTimeString('ar-SA') : 'لم يتم التحديث بعد'}
                  </span>
                </div>
              </div>
            )}
            
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-800 dark:text-red-200">{error}</span>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <OrderManager 
            orders={dashboardState.orders} 
            onOrderUpdate={(updatedOrders) => {
              setDashboardState(prev => ({ 
                ...prev, 
                orders: updatedOrders,
                lastUpdated: Date.now()
              }))
            }}
          />
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <ProductManager 
            products={dashboardState.products} 
            onProductUpdate={(updatedProducts) => {
              setDashboardState(prev => ({ 
                ...prev, 
                products: updatedProducts,
                lastUpdated: Date.now()
              }))
            }}
          />
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard 
            orders={dashboardState.orders} 
            products={dashboardState.products}
          />
        )}
      </div>
    </div>
  )
}

// تصدير المكون مع تحسين الأداء
AdminDashboard.displayName = 'AdminDashboard'
export default AdminDashboard