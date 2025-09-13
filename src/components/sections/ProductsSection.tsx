'use client'

/**
 * Enhanced Products Section Component
 * 
 * Features:
 * - Optimized performance with memoization
 * - Advanced filtering and sorting
 * - Loading states and error handling
 * - Responsive grid layout
 * - Search functionality
 * - Pagination
 * - RTL support
 */

import React, { memo, useState, useCallback, useMemo, useEffect } from 'react'
import { Search, Filter, Grid, List, ChevronDown } from 'lucide-react'
import ProductCard from '@/components/common/ProductCard'
import { LoadingGrid } from '@/components/common/Loading'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import { useToast } from '@/store/useStore'
import type { Product } from '@/types'

// Mock products data - في التطبيق الحقيقي، ستأتي من API
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'كيكة الشوكولاتة الفاخرة',
    price: 150,
    salePrice: 120,
    image: '/images/cake1.jpg',
    rating: 4.8,
    reviews: 245,
    category: 'chocolate',
    description: 'كيكة شوكولاتة غنية ولذيذة مع طبقات من الكريمة الطازجة'
  },
  {
    id: '2',
    name: 'كيكة الفراولة الطبيعية',
    price: 130,
    image: '/images/cake2.jpg',
    rating: 4.7,
    reviews: 189,
    category: 'fruit',
    description: 'كيكة فراولة طازجة مع قطع الفراولة الحقيقية'
  },
  {
    id: '3',
    name: 'كيكة الفانيليا الكلاسيكية',
    price: 110,
    salePrice: 90,
    image: '/images/cake3.jpg',
    rating: 4.6,
    reviews: 156,
    category: 'vanilla',
    description: 'كيكة فانيليا كلاسيكية بطعم أصيل ونكهة رائعة'
  },
  {
    id: '4',
    name: 'كيكة الجزر بالقرفة',
    price: 140,
    image: '/images/cake4.jpg',
    rating: 4.5,
    reviews: 203,
    category: 'special',
    description: 'كيكة جزر صحية ولذيذة مع لمسة من القرفة'
  },
  {
    id: '5',
    name: 'كيكة الليمون المنعشة',
    price: 125,
    image: '/images/cake5.jpg',
    rating: 4.9,
    reviews: 312,
    category: 'citrus',
    description: 'كيكة ليمون منعشة مع كريمة الليمون الطبيعية'
  },
  {
    id: '6',
    name: 'كيكة التيراميسو الإيطالية',
    price: 180,
    salePrice: 150,
    image: '/images/cake6.jpg',
    rating: 4.9,
    reviews: 87,
    category: 'special',
    description: 'كيكة تيراميسو أصلية بطعم القهوة والماسكاربوني'
  }
]

interface ProductsSectionProps {
  className?: string
  showFilters?: boolean
  itemsPerPage?: number
}

type SortOption = 'name' | 'price-low' | 'price-high' | 'rating' | 'newest'
type ViewMode = 'grid' | 'list'

const ProductsSection = memo(({ 
  className = '', 
  showFilters = true, 
  itemsPerPage = 6 
}: ProductsSectionProps) => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [currentPage, setCurrentPage] = useState(1)
  const [showFiltersPanel, setShowFiltersPanel] = useState(false)
  
  const { showError, showSuccess } = useToast()

  // Simulate API call
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        setProducts(mockProducts)
        showSuccess('تم تحميل المنتجات بنجاح')
      } catch (err) {
        const errorMessage = 'فشل في تحميل المنتجات'
        setError(errorMessage)
        showError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  // Get unique categories
  const categories = useMemo(() => {
    const categoryLabels: Record<string, string> = {
      'chocolate': 'كيك الشوكولاتة',
      'fruit': 'كيك الفواكه',
      'vanilla': 'كيك الفانيليا',
      'special': 'كيك مميز',
      'citrus': 'كيك الحمضيات'
    }
    
    const cats = Array.from(new Set(products.map(p => p.category)))
    return [{ value: 'all', label: 'جميع الفئات' }, ...cats.map(cat => ({ value: cat, label: categoryLabels[cat] || cat }))]
  }, [products])

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
      
      return matchesSearch && matchesCategory
    })

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name, 'ar')
        case 'price-low':
          return (a.salePrice || a.price) - (b.salePrice || b.price)
        case 'price-high':
          return (b.salePrice || b.price) - (a.salePrice || a.price)
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        case 'newest':
        default:
          return 0 // Keep original order for newest
      }
    })

    return filtered
  }, [products, searchTerm, selectedCategory, sortBy])

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage)
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredAndSortedProducts.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredAndSortedProducts, currentPage, itemsPerPage])

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term)
    setCurrentPage(1)
  }, [])

  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((sort: SortOption) => {
    setSortBy(sort)
    setCurrentPage(1)
  }, [])

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleQuickView = useCallback((product: Product) => {
    // Implement quick view modal
    console.log('Quick view:', product)
  }, [])

  if (loading) {
    return (
      <section className={`py-16 ${className}`}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              كيكاتنا المميزة
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              اكتشف مجموعتنا الواسعة من الكيكات الطازجة والمخبوزات اللذيذة
            </p>
          </div>
          <LoadingGrid count={6} />
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className={`py-16 ${className}`}>
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              كيكاتنا المميزة
            </h2>
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md mx-auto">
              <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                إعادة المحاولة
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <ErrorBoundary>
      <section className={`py-16 bg-gray-50 dark:bg-gray-900 ${className}`}>
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              كيكاتنا المميزة
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              اكتشف مجموعتنا الواسعة من الكيكات الطازجة والمخبوزات اللذيذة
            </p>
          </div>

          {/* Filters and Controls */}
          {showFilters && (
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="البحث في الكيكات..."
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="
                      w-full pl-10 rtl:pl-4 rtl:pr-10 pr-4 py-3 rounded-lg
                      border border-gray-300 dark:border-gray-600
                      bg-white dark:bg-gray-800
                      text-gray-900 dark:text-white
                      focus:ring-2 focus:ring-primary-500 focus:border-transparent
                      transition-all duration-200
                    "
                  />
                </div>

                {/* Controls */}
                <div className="flex items-center gap-4">
                  {/* Category Filter */}
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="
                      px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600
                      bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                      focus:ring-2 focus:ring-primary-500 focus:border-transparent
                      transition-all duration-200
                    "
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>

                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value as SortOption)}
                    className="
                      px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600
                      bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                      focus:ring-2 focus:ring-primary-500 focus:border-transparent
                      transition-all duration-200
                    "
                  >
                    <option value="newest">الأحدث</option>
                    <option value="name">الاسم</option>
                    <option value="price-low">السعر: من الأقل للأعلى</option>
                    <option value="price-high">السعر: من الأعلى للأقل</option>
                    <option value="rating">التقييم</option>
                  </select>

                  {/* View Mode */}
                  <div className="flex border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`
                        p-3 transition-colors
                        ${viewMode === 'grid'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }
                      `}
                      aria-label="عرض شبكي"
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`
                        p-3 transition-colors
                        ${viewMode === 'list'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }
                      `}
                      aria-label="عرض قائمة"
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Results Info */}
          <div className="mb-6 text-sm text-gray-600 dark:text-gray-400">
            عرض {paginatedProducts.length} من {filteredAndSortedProducts.length} منتج
          </div>

          {/* Products Grid */}
          {paginatedProducts.length > 0 ? (
            <div className={`
              ${viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'space-y-4'
              }
            `}>
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={handleQuickView}
                  className={viewMode === 'list' ? 'flex' : ''}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                لم يتم العثور على منتجات تطابق البحث
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex justify-center">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="
                    px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600
                    bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300
                    hover:bg-gray-50 dark:hover:bg-gray-700
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-200
                  "
                >
                  السابق
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`
                      px-4 py-2 rounded-lg transition-all duration-200
                      ${page === currentPage
                        ? 'bg-primary-600 text-white'
                        : 'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }
                    `}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="
                    px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600
                    bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300
                    hover:bg-gray-50 dark:hover:bg-gray-700
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-200
                  "
                >
                  التالي
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </ErrorBoundary>
  )
})

ProductsSection.displayName = 'ProductsSection'

export default ProductsSection