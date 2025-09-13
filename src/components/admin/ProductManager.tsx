"use client"

import { useState, useCallback, memo, useEffect, useMemo } from 'react'
import { Plus, Edit, Trash2, Eye, Package, AlertCircle, CheckCircle, RefreshCw, Search } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/Dialog'
import ImageUpload from './ImageUpload'
import { databaseService } from '../../services/database'

interface Product {
  id: string
  name: string
  price: number
  stock: number
  sales: number
  status: 'active' | 'inactive'
  description?: string
  image?: string
}

interface ProductManagerProps {
  products: Product[]
  onProductUpdate?: (products: Product[]) => void
}

interface ProductState {
  products: Product[]
  isLoading: boolean
  error: string | null
  lastUpdated: number | null
  syncStatus: 'idle' | 'syncing' | 'error'
}

/**
 * مكون إدارة المنتجات المحسن مع التزامن الفوري
 * يوفر واجهة شاملة لإضافة وتعديل وحذف المنتجات مع التحديث التلقائي
 */
const ProductManager = memo(({ products: initialProducts, onProductUpdate }: ProductManagerProps) => {
  const [productState, setProductState] = useState<ProductState>({
    products: initialProducts,
    isLoading: false,
    error: null,
    lastUpdated: Date.now(),
    syncStatus: 'idle'
  })
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<NodeJS.Timeout | null>(null)

  // تحديث المنتجات من الخادم
  const refreshProducts = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setProductState(prev => ({ ...prev, isLoading: true, syncStatus: 'syncing' }))
      }
      
      const freshProducts = await databaseService.getProducts()
      
      setProductState(prev => ({
        ...prev,
        products: freshProducts,
        isLoading: false,
        error: null,
        lastUpdated: Date.now(),
        syncStatus: 'idle'
      }))
      
      onProductUpdate?.(freshProducts)
    } catch (error) {
      console.error('خطأ في تحديث المنتجات:', error)
      setProductState(prev => ({
        ...prev,
        isLoading: false,
        error: 'فشل في تحديث المنتجات',
        syncStatus: 'error'
      }))
    }
  }, [onProductUpdate])

  // بدء التحديث التلقائي
  const startAutoRefresh = useCallback(() => {
    if (autoRefreshInterval) {
      clearInterval(autoRefreshInterval)
    }
    
    const interval = setInterval(() => {
      refreshProducts(false)
    }, 45000) // كل 45 ثانية
    
    setAutoRefreshInterval(interval)
  }, [refreshProducts, autoRefreshInterval])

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

  // تحديث المنتجات عند تغيير البيانات الخارجية
  useEffect(() => {
    if (initialProducts !== productState.products) {
      setProductState(prev => ({
        ...prev,
        products: initialProducts,
        lastUpdated: Date.now()
      }))
    }
  }, [initialProducts, productState.products])

  // تصفية المنتجات مع useMemo للأداء
  const filteredProducts = useMemo(() => {
    return productState.products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = filterStatus === 'all' || product.status === filterStatus
      return matchesSearch && matchesStatus
    })
  }, [productState.products, searchTerm, filterStatus])

  // إضافة منتج جديد مع التزامن
  const handleAddProduct = useCallback(async (newProduct: Omit<Product, 'id'>) => {
    try {
      setProductState(prev => ({ ...prev, syncStatus: 'syncing' }))
      
      const product: Product = {
        ...newProduct,
        id: Date.now().toString(),
        sales: 0
      }
      
      // إضافة محلية فورية
      const updatedProducts = [...productState.products, product]
      
      setProductState(prev => ({
        ...prev,
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      // إضافة على الخادم
      await databaseService.createProduct(product)
      
      setProductState(prev => ({ ...prev, syncStatus: 'idle', error: null }))
      onProductUpdate?.(updatedProducts)
      setIsAddDialogOpen(false)
      
      // تحديث من الخادم للتأكد من التزامن
      setTimeout(() => refreshProducts(false), 1000)
      
    } catch (error) {
      console.error('خطأ في إضافة المنتج:', error)
      setProductState(prev => ({
        ...prev,
        syncStatus: 'error',
        error: 'فشل في إضافة المنتج'
      }))
      
      // إعادة تحميل البيانات في حالة الفشل
      refreshProducts(false)
    }
  }, [productState.products, onProductUpdate, refreshProducts])

  // تعديل منتج مع التزامن
  const handleEditProduct = useCallback(async (updatedProduct: Product) => {
    try {
      setProductState(prev => ({ ...prev, syncStatus: 'syncing' }))
      
      // تحديث محلي فوري
      const updatedProducts = productState.products.map(p => 
        p.id === updatedProduct.id ? updatedProduct : p
      )
      
      setProductState(prev => ({
        ...prev,
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      // تحديث على الخادم
      await databaseService.updateProduct(updatedProduct.id, updatedProduct)
      
      setProductState(prev => ({ ...prev, syncStatus: 'idle', error: null }))
      onProductUpdate?.(updatedProducts)
      setEditingProduct(null)
      
      // تحديث من الخادم للتأكد من التزامن
      setTimeout(() => refreshProducts(false), 1000)
      
    } catch (error) {
      console.error('خطأ في تعديل المنتج:', error)
      setProductState(prev => ({
        ...prev,
        syncStatus: 'error',
        error: 'فشل في تعديل المنتج'
      }))
      
      // إعادة تحميل البيانات في حالة الفشل
      refreshProducts(false)
    }
  }, [productState.products, onProductUpdate, refreshProducts])

  // حذف منتج مع التزامن
  const handleDeleteProduct = useCallback(async (productId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      return
    }
    
    try {
      setProductState(prev => ({ ...prev, syncStatus: 'syncing' }))
      
      // حذف محلي فوري
      const updatedProducts = productState.products.filter(p => p.id !== productId)
      
      setProductState(prev => ({
        ...prev,
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      // حذف من الخادم
      await databaseService.deleteProduct(productId)
      
      setProductState(prev => ({ ...prev, syncStatus: 'idle', error: null }))
      onProductUpdate?.(updatedProducts)
      
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error)
      setProductState(prev => ({
        ...prev,
        syncStatus: 'error',
        error: 'فشل في حذف المنتج'
      }))
      
      // إعادة تحميل البيانات في حالة الفشل
      refreshProducts(false)
    }
  }, [productState.products, onProductUpdate, refreshProducts])

  // تغيير حالة المنتج مع التزامن
  const toggleProductStatus = useCallback(async (productId: string) => {
    try {
      setProductState(prev => ({ ...prev, syncStatus: 'syncing' }))
      
      // تحديث محلي فوري
      const updatedProducts = productState.products.map(p => 
        p.id === productId 
          ? { ...p, status: p.status === 'active' ? 'inactive' as const : 'active' as const }
          : p
      )
      
      setProductState(prev => ({
        ...prev,
        products: updatedProducts,
        lastUpdated: Date.now()
      }))
      
      const product = productState.products.find(p => p.id === productId)
      if (product) {
        const newStatus = product.status === 'active' ? 'inactive' : 'active'
        await databaseService.updateProduct(productId, { ...product, status: newStatus })
      }
      
      setProductState(prev => ({ ...prev, syncStatus: 'idle', error: null }))
      onProductUpdate?.(updatedProducts)
      
      // تحديث من الخادم للتأكد من التزامن
      setTimeout(() => refreshProducts(false), 1000)
      
    } catch (error) {
      console.error('خطأ في تغيير حالة المنتج:', error)
      setProductState(prev => ({
        ...prev,
        syncStatus: 'error',
        error: 'فشل في تغيير حالة المنتج'
      }))
      
      // إعادة تحميل البيانات في حالة الفشل
      refreshProducts(false)
    }
  }, [productState.products, onProductUpdate, refreshProducts])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            إدارة المنتجات
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            إضافة وتعديل وإدارة منتجات Sendreen Beauty
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refreshProducts(true)}
            disabled={productState.isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${productState.isLoading ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                إضافة منتج جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة منتج جديد</DialogTitle>
              </DialogHeader>
              <ProductForm onSubmit={handleAddProduct} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            {productState.syncStatus === 'syncing' && (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-blue-600 dark:text-blue-400">جاري المزامنة...</span>
              </>
            )}
            {productState.syncStatus === 'idle' && productState.lastUpdated && (
              <>
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-gray-600 dark:text-gray-400">
                  آخر تحديث: {new Date(productState.lastUpdated).toLocaleTimeString('ar-SA')}
                </span>
              </>
            )}
            {productState.syncStatus === 'error' && (
              <>
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-red-600 dark:text-red-400">خطأ في المزامنة</span>
              </>
            )}
          </div>
          
          {productState.error && (
            <span className="text-red-600 dark:text-red-400 text-xs">
              {productState.error}
            </span>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="البحث في المنتجات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="all">جميع المنتجات</option>
          <option value="active">المنتجات النشطة</option>
          <option value="inactive">المنتجات غير النشطة</option>
        </select>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onEdit={setEditingProduct}
            onDelete={handleDeleteProduct}
            onToggleStatus={toggleProductStatus}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            {searchTerm || filterStatus !== 'all' 
              ? 'لا توجد منتجات تطابق البحث'
              : 'لا توجد منتجات بعد'}
          </p>
        </div>
      )}

      {/* Edit Dialog */}
      {editingProduct && (
        <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تعديل المنتج</DialogTitle>
            </DialogHeader>
            <ProductForm
              initialData={editingProduct}
              onSubmit={handleEditProduct}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
})

// مكون بطاقة المنتج
const ProductCard = memo(({ product, onEdit, onDelete, onToggleStatus }: {
  product: Product
  onEdit: (product: Product) => void
  onDelete: (id: string) => void
  onToggleStatus: (id: string) => void
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
      {/* صورة المنتج */}
      {product.image && (
        <div className="w-full h-48 bg-gray-100 dark:bg-gray-700">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
            {product.name}
          </h3>
          <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            {product.price.toLocaleString('ar-SA')} ريال
          </p>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          product.status === 'active'
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
        }`}>
          {product.status === 'active' ? 'نشط' : 'غير نشط'}
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">المخزون:</span>
          <span className={`font-medium ${
            product.stock > 10 
              ? 'text-green-600 dark:text-green-400'
              : product.stock > 0
              ? 'text-yellow-600 dark:text-yellow-400'
              : 'text-red-600 dark:text-red-400'
          }`}>
            {product.stock} قطعة
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">المبيعات:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {product.sales} مبيعة
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(product)}
          className="flex-1"
        >
          <Edit className="w-4 h-4 mr-1" />
          تعديل
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onToggleStatus(product.id)}
          className={product.status === 'active' ? 'text-red-600' : 'text-green-600'}
        >
          {product.status === 'active' ? (
            <AlertCircle className="w-4 h-4" />
          ) : (
            <CheckCircle className="w-4 h-4" />
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(product.id)}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      </div>
    </div>
  )
})

// مكون نموذج المنتج
const ProductForm = memo(({ initialData, onSubmit }: {
  initialData?: Product
  onSubmit: (product: any) => void
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    price: initialData?.price || 0,
    stock: initialData?.stock || 0,
    status: initialData?.status || 'active' as const,
    description: initialData?.description || '',
    image: initialData?.image || ''
  })
  const [imageFile, setImageFile] = useState<File | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // في التطبيق الحقيقي، يجب رفع الصورة إلى الخادم أولاً
    let finalFormData = { ...formData }
    if (imageFile) {
      // محاكاة رفع الصورة - في التطبيق الحقيقي يجب استخدام API
      const imageUrl = URL.createObjectURL(imageFile)
      finalFormData.image = imageUrl
    }
    
    if (initialData) {
      onSubmit({ ...initialData, ...finalFormData })
    } else {
      onSubmit(finalFormData)
    }
  }

  const handleImageUpload = (file: File) => {
    setImageFile(file)
  }

  const handleImageRemove = () => {
    setImageFile(null)
    setFormData(prev => ({ ...prev, image: '' }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="اسم المنتج"
        value={formData.name}
        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
        required
      />
      
      <Input
        label="السعر (ريال)"
        type="number"
        value={formData.price}
        onChange={(e) => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))}
        required
        min="0"
      />
      
      <Input
        label="الكمية في المخزون"
        type="number"
        value={formData.stock}
        onChange={(e) => setFormData(prev => ({ ...prev, stock: Number(e.target.value) }))}
        required
        min="0"
      />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          الحالة
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="active">نشط</option>
          <option value="inactive">غير نشط</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          الوصف (اختياري)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          rows={3}
          placeholder="وصف المنتج..."
        />
      </div>
      
      <ImageUpload
        onImageUpload={handleImageUpload}
        currentImage={formData.image}
        onImageRemove={handleImageRemove}
        maxSize={5}
        acceptedTypes={['image/jpeg', 'image/png', 'image/webp']}
        className="mt-4"
      />
      
      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1">
          {initialData ? 'حفظ التغييرات' : 'إضافة المنتج'}
        </Button>
      </div>
    </form>
  )
})

ProductManager.displayName = 'ProductManager'
ProductCard.displayName = 'ProductCard'
ProductForm.displayName = 'ProductForm'

export default ProductManager
export type { Product }