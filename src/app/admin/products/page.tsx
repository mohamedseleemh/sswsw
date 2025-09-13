"use client"

import { useState, useEffect, memo, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Upload,
  Save,
  X,
  Package,
  DollarSign,
  Tag,
  Image as ImageIcon
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  category: string
  image: string
  ingredients: string[]
  preparationSteps: string[]
  features: string[]
  inStock: boolean
  stockQuantity: number
  createdAt: string
  updatedAt: string
}

/**
 * مكون إدارة المنتجات
 * يوفر واجهة شاملة لإضافة وتعديل وحذف المنتجات
 */
const ProductsManagement = memo(() => {
  const [products, setProducts] = useState<Product[]>([
    {
      id: 'PROD-001',
      name: 'كيكة سندرين الكلاسيكية',
      description: 'كيكة لذيذة ومميزة مصنوعة من أجود المكونات الطبيعية، تتميز بطعمها الرائع وقوامها الطري',
      price: 299,
      originalPrice: 399,
      category: 'كيك',
      image: '/images/sendreen-cake.jpg',
      ingredients: [
        'دقيق فاخر عالي الجودة',
        'بيض طازج من مزارع محلية',
        'زبدة طبيعية غير مملحة',
        'سكر ناعم مكرر',
        'فانيليا طبيعية',
        'بيكنج باودر',
        'حليب طازج كامل الدسم',
        'كريمة طبخ فاخرة'
      ],
      preparationSteps: [
        'خلط المكونات الجافة في وعاء كبير',
        'إضافة البيض والحليب تدريجياً',
        'خفق المزيج حتى الحصول على قوام ناعم',
        'إضافة الزبدة المذابة والفانيليا',
        'سكب المزيج في قالب مدهون',
        'الخبز في فرن محمى على 180 درجة لمدة 45 دقيقة',
        'التبريد وإضافة الكريمة والزينة'
      ],
      features: [
        'مصنوعة من مكونات طبيعية 100%',
        'طعم لذيذ ومميز',
        'قوام طري ومثالي',
        'مناسبة لجميع المناسبات',
        'تحضير طازج يومياً',
        'ضمان الجودة والطعم'
      ],
      inStock: true,
      stockQuantity: 50,
      createdAt: '2024-01-01T00:00:00',
      updatedAt: '2024-01-15T10:30:00'
    }
  ])

  const [searchTerm, setSearchTerm] = useState('')
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    originalPrice: 0,
    category: 'كيك',
    image: '',
    ingredients: [''],
    preparationSteps: [''],
    features: [''],
    inStock: true,
    stockQuantity: 0
  })
  const router = useRouter()

  useEffect(() => {
    // التحقق من تسجيل الدخول
    const authStatus = localStorage.getItem('adminAuth')
    if (!authStatus || authStatus !== 'true') {
      router.push('/admin/login')
    }
  }, [])

  // تصفية المنتجات مع useMemo لتحسين الأداء
  const filteredProducts = useMemo(() => {
    return products.filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [products, searchTerm])

  // معالج إضافة منتج جديد مع useCallback لتحسين الأداء
  const handleAddProduct = useCallback(() => {
    if (newProduct.name && newProduct.price) {
      const product: Product = {
        id: `PROD-${String(products.length + 1).padStart(3, '0')}`,
        name: newProduct.name,
        description: newProduct.description || '',
        price: newProduct.price,
        originalPrice: newProduct.originalPrice,
        category: newProduct.category || 'كيك',
        image: newProduct.image || '/images/default-product.jpg',
        ingredients: newProduct.ingredients?.filter(i => i.trim()) || [],
        preparationSteps: newProduct.preparationSteps?.filter(s => s.trim()) || [],
        features: newProduct.features?.filter(f => f.trim()) || [],
        inStock: newProduct.inStock ?? true,
        stockQuantity: newProduct.stockQuantity || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      setProducts(prevProducts => [...prevProducts, product])
      setNewProduct({
        name: '',
        description: '',
        price: 0,
        originalPrice: 0,
        category: 'كيك',
        image: '',
        ingredients: [''],
        preparationSteps: [''],
        features: [''],
        inStock: true,
        stockQuantity: 0
      })
      setShowAddProduct(false)
    }
  }, [newProduct, products.length])

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setNewProduct(product)
    setShowAddProduct(true)
  }

  const handleUpdateProduct = () => {
    if (editingProduct && newProduct.name && newProduct.price) {
      const updatedProduct: Product = {
        ...editingProduct,
        name: newProduct.name,
        description: newProduct.description || '',
        price: newProduct.price,
        originalPrice: newProduct.originalPrice,
        category: newProduct.category || 'كيك',
        image: newProduct.image || '/images/default-product.jpg',
        ingredients: newProduct.ingredients?.filter(i => i.trim()) || [],
        preparationSteps: newProduct.preparationSteps?.filter(s => s.trim()) || [],
        features: newProduct.features?.filter(f => f.trim()) || [],
        inStock: newProduct.inStock ?? true,
        stockQuantity: newProduct.stockQuantity || 0,
        updatedAt: new Date().toISOString()
      }
      
      setProducts(products.map(p => p.id === editingProduct.id ? updatedProduct : p))
      setEditingProduct(null)
      setNewProduct({
        name: '',
        description: '',
        price: 0,
        originalPrice: 0,
        category: 'كيك',
        image: '',
        ingredients: [''],
        preparationSteps: [''],
        features: [''],
        inStock: true,
        stockQuantity: 0
      })
      setShowAddProduct(false)
    }
  }

  // معالج حذف المنتج مع useCallback لتحسين الأداء
  const handleDeleteProduct = useCallback((productId: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      setProducts(prevProducts => prevProducts.filter(p => p.id !== productId))
    }
  }, [])

  const addArrayItem = (field: 'ingredients' | 'preparationSteps' | 'features') => {
    setNewProduct({
      ...newProduct,
      [field]: [...(newProduct[field] || []), '']
    })
  }

  const updateArrayItem = (field: 'ingredients' | 'preparationSteps' | 'features', index: number, value: string) => {
    const updatedArray = [...(newProduct[field] || [])]
    updatedArray[index] = value
    setNewProduct({
      ...newProduct,
      [field]: updatedArray
    })
  }

  const removeArrayItem = (field: 'ingredients' | 'preparationSteps' | 'features', index: number) => {
    const updatedArray = (newProduct[field] || []).filter((_, i) => i !== index)
    setNewProduct({
      ...newProduct,
      [field]: updatedArray
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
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
                إدارة المنتجات
              </h1>
            </div>
            <button
              onClick={() => {
                setEditingProduct(null)
                setNewProduct({
                  name: '',
                  description: '',
                  price: 0,
                  originalPrice: 0,
                  category: 'كيك',
                  image: '',
                  ingredients: [''],
                  preparationSteps: [''],
                  features: [''],
                  inStock: true,
                  stockQuantity: 0
                })
                setShowAddProduct(true)
              }}
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 rtl:space-x-reverse transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>إضافة منتج جديد</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="relative">
            <Search className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="البحث في المنتجات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-12 rtl:pl-12 rtl:pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="relative h-48">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-2 right-2 rtl:right-auto rtl:left-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    product.inStock 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                    {product.inStock ? 'متوفر' : 'غير متوفر'}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {product.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                  {product.description}
                </p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <span className="text-2xl font-bold text-primary-600">
                      {product.price} ريال
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-sm text-gray-500 line-through">
                        {product.originalPrice} ريال
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
                    <Package className="w-4 h-4" />
                    <span>{product.stockQuantity}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(product.updatedAt)}
                  </span>
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <button 
                      onClick={() => handleEditProduct(product)}
                      className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                      title="تعديل"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add/Edit Product Modal */}
        {showAddProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
                  </h3>
                  <button 
                    onClick={() => {
                      setShowAddProduct(false)
                      setEditingProduct(null)
                    }}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      اسم المنتج *
                    </label>
                    <input
                      type="text"
                      value={newProduct.name || ''}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="أدخل اسم المنتج"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      الفئة
                    </label>
                    <select
                      value={newProduct.category || 'كيك'}
                      onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="كيك">كيك</option>
                      <option value="حلويات">حلويات</option>
                      <option value="مشروبات">مشروبات</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الوصف
                  </label>
                  <textarea
                    value={newProduct.description || ''}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="أدخل وصف المنتج"
                  />
                </div>
                
                {/* Price and Stock */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      السعر *
                    </label>
                    <input
                      type="number"
                      value={newProduct.price || 0}
                      onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="0"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      السعر الأصلي
                    </label>
                    <input
                      type="number"
                      value={newProduct.originalPrice || 0}
                      onChange={(e) => setNewProduct({...newProduct, originalPrice: Number(e.target.value)})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="0"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      الكمية المتوفرة
                    </label>
                    <input
                      type="number"
                      value={newProduct.stockQuantity || 0}
                      onChange={(e) => setNewProduct({...newProduct, stockQuantity: Number(e.target.value)})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="0"
                    />
                  </div>
                </div>
                
                {/* Image URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    رابط الصورة
                  </label>
                  <input
                    type="url"
                    value={newProduct.image || ''}
                    onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                
                {/* Ingredients */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    المكونات
                  </label>
                  {(newProduct.ingredients || ['']).map((ingredient, index) => (
                    <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                      <input
                        type="text"
                        value={ingredient}
                        onChange={(e) => updateArrayItem('ingredients', index, e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="أدخل المكون"
                      />
                      <button
                        onClick={() => removeArrayItem('ingredients', index)}
                        className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addArrayItem('ingredients')}
                    className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 text-sm"
                  >
                    + إضافة مكون
                  </button>
                </div>
                
                {/* Preparation Steps */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    خطوات التحضير
                  </label>
                  {(newProduct.preparationSteps || ['']).map((step, index) => (
                    <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => updateArrayItem('preparationSteps', index, e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="أدخل خطوة التحضير"
                      />
                      <button
                        onClick={() => removeArrayItem('preparationSteps', index)}
                        className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addArrayItem('preparationSteps')}
                    className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 text-sm"
                  >
                    + إضافة خطوة
                  </button>
                </div>
                
                {/* Features */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    المميزات
                  </label>
                  {(newProduct.features || ['']).map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateArrayItem('features', index, e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="أدخل الميزة"
                      />
                      <button
                        onClick={() => removeArrayItem('features', index)}
                        className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addArrayItem('features')}
                    className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 text-sm"
                  >
                    + إضافة ميزة
                  </button>
                </div>
                
                {/* Stock Status */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="inStock"
                    checked={newProduct.inStock ?? true}
                    onChange={(e) => setNewProduct({...newProduct, inStock: e.target.checked})}
                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <label htmlFor="inStock" className="mr-2 rtl:mr-0 rtl:ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                    متوفر في المخزون
                  </label>
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-4 rtl:space-x-reverse">
                <button
                  onClick={() => {
                    setShowAddProduct(false)
                    setEditingProduct(null)
                  }}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={editingProduct ? handleUpdateProduct : handleAddProduct}
                  className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors flex items-center space-x-2 rtl:space-x-reverse"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingProduct ? 'تحديث' : 'إضافة'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// تصدير المكون مع تحسين الأداء
ProductsManagement.displayName = 'ProductsManagement'
export default ProductsManagement