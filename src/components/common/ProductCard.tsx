'use client'

/**
 * Enhanced Product Card Component
 * 
 * Features:
 * - Optimized performance with memoization
 * - Loading states and error handling
 * - Smooth animations
 * - Responsive design
 * - RTL support
 * - Accessibility features
 * - Image lazy loading
 */

import React, { memo, useCallback, useState } from 'react'
import Image from 'next/image'
import { Star, ShoppingCart, Heart, Eye } from 'lucide-react'
import { useCart } from '@/store/useStore'
import { useToast } from '@/store/useStore'
import { LoadingSpinner } from './Loading'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
  onQuickView?: (product: Product) => void
  className?: string
}

const ProductCard = memo(({ product, onQuickView, className = '' }: ProductCardProps) => {
  const [imageLoading, setImageLoading] = useState(true)
  const [imageError, setImageError] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  
  const { addItem, isLoading: cartLoading } = useCart()
  const { showSuccess, showError } = useToast()

  const handleAddToCart = useCallback(async () => {
    try {
      await addItem(product)
      showSuccess(`تم إضافة ${product.name} إلى السلة بنجاح`)
    } catch (error) {
      showError('فشل في إضافة المنتج إلى السلة')
    }
  }, [addItem, product, showSuccess, showError])

  const handleWishlistToggle = useCallback(() => {
    setIsWishlisted(!isWishlisted)
    if (!isWishlisted) {
      showSuccess(`تم إضافة ${product.name} إلى المفضلة`)
    } else {
      showSuccess(`تم حذف ${product.name} من المفضلة`)
    }
  }, [isWishlisted, product.name, showSuccess])

  const handleQuickView = useCallback(() => {
    onQuickView?.(product)
  }, [onQuickView, product])

  const handleImageLoad = useCallback(() => {
    setImageLoading(false)
  }, [])

  const handleImageError = useCallback(() => {
    setImageLoading(false)
    setImageError(true)
  }, [])

  const renderStars = useCallback((rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300 dark:text-gray-600'
        }`}
      />
    ))
  }, [])

  return (
    <div
      className={`
        group relative bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl
        transition-all duration-300 transform hover:-translate-y-1
        border border-gray-200 dark:border-gray-700
        overflow-hidden
        ${className}
      `}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-700">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        )}
        
        {!imageError ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className={`
              object-cover transition-all duration-300
              group-hover:scale-105
              ${imageLoading ? 'opacity-0' : 'opacity-100'}
            `}
            onLoad={handleImageLoad}
            onError={handleImageError}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={false}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
            <div className="text-center">
              <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">فشل في تحميل الصورة</p>
            </div>
          </div>
        )}

        {/* Overlay Actions */}
        <div className="
          absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100
          transition-opacity duration-300
          flex items-center justify-center gap-2
        ">
          <button
            onClick={handleQuickView}
            className="
              p-2 bg-white/90 dark:bg-gray-800/90 rounded-full
              text-gray-700 dark:text-gray-300
              hover:bg-white dark:hover:bg-gray-800
              transition-all duration-200 transform hover:scale-110
              shadow-lg
            "
            aria-label="عرض سريع"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleWishlistToggle}
            className={`
              p-2 rounded-full transition-all duration-200 transform hover:scale-110
              shadow-lg
              ${isWishlisted
                ? 'bg-red-500 text-white'
                : 'bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800'
              }
            `}
            aria-label={isWishlisted ? 'حذف من المفضلة' : 'إضافة للمفضلة'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Sale Badge */}
        {product.salePrice && (
          <div className="absolute top-2 left-2 rtl:left-auto rtl:right-2">
            <span className="
              bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full
              shadow-lg
            ">
              خصم {Math.round(((product.price - product.salePrice) / product.price) * 100)}%
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="
          font-semibold text-gray-900 dark:text-white mb-2
          line-clamp-2 text-sm leading-tight
        ">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex">
            {renderStars(product.rating || 0)}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">
            ({product.reviews || 0})
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="font-bold text-lg text-primary-600 dark:text-primary-400">
            {product.salePrice || product.price} ر.س
          </span>
          {product.salePrice && (
            <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
              {product.price} ر.س
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={cartLoading}
          className={`
            w-full py-2 px-4 rounded-lg font-medium text-sm
            transition-all duration-200 transform
            flex items-center justify-center gap-2
            ${cartLoading
              ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700 text-white hover:scale-105 active:scale-95 shadow-md hover:shadow-lg'
            }
          `}
          aria-label={`إضافة ${product.name} إلى السلة`}
        >
          {cartLoading ? (
            <LoadingSpinner size="sm" color="currentColor" />
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              إضافة للسلة
            </>
          )}
        </button>
      </div>
    </div>
  )
})

ProductCard.displayName = 'ProductCard'

export default ProductCard