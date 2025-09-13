"use client"

import { useState, useMemo, memo, useEffect, useCallback } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package, 
  ShoppingCart, 
  Users, 
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Clock,
  CheckCircle,
  RefreshCw,
  AlertCircle
} from 'lucide-react'
import { databaseService } from '../../services/database'

interface Order {
  id: string
  customerName: string
  product: string
  quantity: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled'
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

interface AnalyticsDashboardProps {
  orders: Order[]
  products: Product[]
  onDataUpdate?: (data: { orders: Order[], products: Product[] }) => void
}

interface AnalyticsState {
  orders: Order[]
  products: Product[]
  isLoading: boolean
  error: string | null
  lastUpdated: number | null
  syncStatus: 'idle' | 'syncing' | 'error'
}

/**
 * مكون لوحة التحليلات والإحصائيات المتقدمة
 * يوفر رؤى شاملة حول الأداء والمبيعات
 */
const AnalyticsDashboard = memo(({ orders: initialOrders, products: initialProducts, onDataUpdate }: AnalyticsDashboardProps) => {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month' | 'year'>('month')
  const [analyticsState, setAnalyticsState] = useState<AnalyticsState>({
    orders: initialOrders,
    products: initialProducts,
    isLoading: false,
    error: null,
    lastUpdated: Date.now(),
    syncStatus: 'idle'
  })

  // تحديث البيانات من الخادم
  const refreshData = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setAnalyticsState(prev => ({ ...prev, isLoading: true, syncStatus: 'syncing', error: null }))
      }

      const [ordersData, productsData] = await Promise.all([
        databaseService.getOrders(),
        databaseService.getProducts()
      ])

      const newData = { orders: ordersData, products: productsData }
      
      setAnalyticsState(prev => ({
        ...prev,
        orders: ordersData,
        products: productsData,
        isLoading: false,
        error: null,
        lastUpdated: Date.now(),
        syncStatus: 'idle'
      }))

      onDataUpdate?.(newData)
    } catch (error) {
      console.error('خطأ في تحديث بيانات التحليلات:', error)
      setAnalyticsState(prev => ({
        ...prev,
        isLoading: false,
        error: 'فشل في تحديث البيانات',
        syncStatus: 'error'
      }))
    }
  }, [onDataUpdate])

  // التحديث التلقائي كل 30 ثانية
  useEffect(() => {
    const interval = setInterval(() => {
      if (!analyticsState.isLoading) {
        refreshData(false)
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [refreshData, analyticsState.isLoading])

  // تحديث البيانات عند تغيير البيانات الأولية
  useEffect(() => {
    setAnalyticsState(prev => ({
      ...prev,
      orders: initialOrders,
      products: initialProducts,
      lastUpdated: Date.now()
    }))
  }, [initialOrders, initialProducts])

  // حساب الإحصائيات المتقدمة
  const analytics = useMemo(() => {
    const { orders, products } = analyticsState
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    const yearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000)

    const getDateFilter = () => {
      switch (timeRange) {
        case 'today': return today
        case 'week': return weekAgo
        case 'month': return monthAgo
        case 'year': return yearAgo
        default: return monthAgo
      }
    }

    const filterDate = getDateFilter()
    const filteredOrders = orders.filter(order => new Date(order.date) >= filterDate)
    
    // الإيرادات
    const totalRevenue = filteredOrders.reduce((sum, order) => 
      order.status === 'delivered' ? sum + order.total : sum, 0
    )
    const pendingRevenue = filteredOrders.reduce((sum, order) => 
      order.status !== 'delivered' && order.status !== 'cancelled' ? sum + order.total : sum, 0
    )
    
    // الطلبات
    const totalOrders = filteredOrders.length
    const completedOrders = filteredOrders.filter(o => o.status === 'delivered').length
    const pendingOrders = filteredOrders.filter(o => o.status === 'pending').length
    const cancelledOrders = filteredOrders.filter(o => o.status === 'cancelled').length
    
    // معدل النجاح
    const successRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0
    
    // متوسط قيمة الطلب
    const averageOrderValue = totalOrders > 0 ? totalRevenue / completedOrders : 0
    
    // المنتجات
    const activeProducts = products.filter(p => p.status === 'active').length
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
    const lowStockProducts = products.filter(p => p.stock < 10).length
    
    // أفضل المنتجات مبيعاً
    const topProducts = products
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5)
    
    // إحصائيات الحالة
    const statusStats = {
      pending: filteredOrders.filter(o => o.status === 'pending').length,
      confirmed: filteredOrders.filter(o => o.status === 'confirmed').length,
      preparing: filteredOrders.filter(o => o.status === 'preparing').length,
      delivered: filteredOrders.filter(o => o.status === 'delivered').length,
      cancelled: filteredOrders.filter(o => o.status === 'cancelled').length
    }

    return {
      totalRevenue,
      pendingRevenue,
      totalOrders,
      completedOrders,
      pendingOrders,
      cancelledOrders,
      successRate,
      averageOrderValue,
      activeProducts,
      totalStock,
      lowStockProducts,
      topProducts,
      statusStats
    }
  }, [orders, products, timeRange])

  // بطاقات الإحصائيات الرئيسية
  const mainStats = [
    {
      title: 'إجمالي الإيرادات',
      value: `${analytics.totalRevenue.toLocaleString('ar-SA')} ريال`,
      change: '+12.5%',
      trend: 'up' as const,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'إجمالي الطلبات',
      value: analytics.totalOrders.toString(),
      change: '+8.2%',
      trend: 'up' as const,
      icon: ShoppingCart,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'معدل النجاح',
      value: `${analytics.successRate.toFixed(1)}%`,
      change: '+2.1%',
      trend: 'up' as const,
      icon: Target,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'متوسط قيمة الطلب',
      value: `${analytics.averageOrderValue.toFixed(0)} ريال`,
      change: '-1.5%',
      trend: 'down' as const,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            لوحة التحليلات
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            تحليل شامل للأداء والمبيعات
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Refresh Button */}
          <button
            onClick={() => refreshData(true)}
            disabled={analyticsState.isLoading}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${analyticsState.isLoading ? 'animate-spin' : ''}`} />
            تحديث
          </button>
          
          {/* Time Range Selector */}
          <div className="flex items-center gap-2">
            {(['today', 'week', 'month', 'year'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {range === 'today' && 'اليوم'}
                {range === 'week' && 'أسبوع'}
                {range === 'month' && 'شهر'}
                {range === 'year' && 'سنة'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            {analyticsState.syncStatus === 'syncing' && (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-blue-600 dark:text-blue-400">جاري تحديث التحليلات...</span>
              </>
            )}
            {analyticsState.syncStatus === 'idle' && analyticsState.lastUpdated && (
              <>
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-gray-600 dark:text-gray-400">
                  آخر تحديث: {new Date(analyticsState.lastUpdated).toLocaleTimeString('ar-SA')}
                </span>
              </>
            )}
            {analyticsState.syncStatus === 'error' && (
              <>
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-red-600 dark:text-red-400">خطأ في تحديث التحليلات</span>
              </>
            )}
          </div>
          
          {analyticsState.error && (
            <span className="text-red-600 dark:text-red-400 text-xs">
              {analyticsState.error}
            </span>
          )}
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainStats.map((stat, index) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown
          
          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {stat.value}
                  </p>
                  <div className="flex items-center gap-1">
                    <TrendIcon className={`w-4 h-4 ${
                      stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                    }`} />
                    <span className={`text-sm font-medium ${
                      stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.change}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      من الفترة السابقة
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Order Status Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <PieChart className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              توزيع حالات الطلبات
            </h3>
          </div>
          <div className="space-y-3">
            {Object.entries(analytics.statusStats).map(([status, count]) => {
              const percentage = analytics.totalOrders > 0 ? (count / analytics.totalOrders) * 100 : 0
              const statusLabels = {
                pending: 'في الانتظار',
                confirmed: 'مؤكدة',
                preparing: 'قيد التحضير',
                delivered: 'مكتملة',
                cancelled: 'ملغية'
              }
              const statusColors = {
                pending: 'bg-yellow-500',
                confirmed: 'bg-blue-500',
                preparing: 'bg-orange-500',
                delivered: 'bg-green-500',
                cancelled: 'bg-red-500'
              }
              
              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${statusColors[status as keyof typeof statusColors]}`} />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {statusLabels[status as keyof typeof statusLabels]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {count}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Product Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <Package className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              إحصائيات المنتجات
            </h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">المنتجات النشطة</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {analytics.activeProducts}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">إجمالي المخزون</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {analytics.totalStock}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">منتجات منخفضة المخزون</span>
              <span className={`text-lg font-semibold ${
                analytics.lowStockProducts > 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {analytics.lowStockProducts}
              </span>
            </div>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              تفصيل الإيرادات
            </h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">الإيرادات المحققة</span>
              <span className="text-lg font-semibold text-green-600">
                {analytics.totalRevenue.toLocaleString('ar-SA')} ريال
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">الإيرادات المعلقة</span>
              <span className="text-lg font-semibold text-orange-600">
                {analytics.pendingRevenue.toLocaleString('ar-SA')} ريال
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">إجمالي الإيرادات المتوقعة</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {(analytics.totalRevenue + analytics.pendingRevenue).toLocaleString('ar-SA')} ريال
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <BarChart3 className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            أفضل المنتجات مبيعاً
          </h3>
        </div>
        <div className="space-y-4">
          {analytics.topProducts.map((product, index) => {
            const maxSales = Math.max(...analytics.topProducts.map(p => p.sales))
            const percentage = maxSales > 0 ? (product.sales / maxSales) * 100 : 0
            
            return (
              <div key={product.id} className="flex items-center gap-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-medium text-gray-600 dark:text-gray-400">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {product.name}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {product.sales} مبيعة
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})

AnalyticsDashboard.displayName = 'AnalyticsDashboard'

export default AnalyticsDashboard