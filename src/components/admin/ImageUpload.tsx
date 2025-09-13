"use client"

import React, { useState, useRef, useCallback } from 'react'
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react'

interface ImageUploadProps {
  onImageUpload: (file: File) => void
  currentImage?: string
  onImageRemove?: () => void
  maxSize?: number // بالميجابايت
  acceptedTypes?: string[]
  className?: string
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageUpload,
  currentImage,
  onImageRemove,
  maxSize = 5, // 5MB افتراضي
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'],
  className = ''
}) => {
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(currentImage || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFile = useCallback((file: File): string | null => {
    // التحقق من نوع الملف
    if (!acceptedTypes.includes(file.type)) {
      return `نوع الملف غير مدعوم. الأنواع المدعومة: ${acceptedTypes.map(type => type.split('/')[1]).join(', ')}`
    }

    // التحقق من حجم الملف
    if (file.size > maxSize * 1024 * 1024) {
      return `حجم الملف كبير جداً. الحد الأقصى: ${maxSize}MB`
    }

    return null
  }, [acceptedTypes, maxSize])

  const handleFile = useCallback((file: File) => {
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    
    // إنشاء معاينة للصورة
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    // رفع الملف
    onImageUpload(file)
  }, [validateFile, onImageUpload])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [handleFile])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }, [handleFile])

  const handleClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleRemove = useCallback(() => {
    setPreview(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    onImageRemove?.()
  }, [onImageRemove])

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          صورة المنتج
        </label>
      </div>

      {preview ? (
        // عرض الصورة المرفوعة
        <div className="relative group">
          <div className="relative w-full h-48 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
            <img
              src={preview}
              alt="معاينة الصورة"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2 rtl:space-x-reverse">
                <button
                  onClick={handleClick}
                  className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 p-2 rounded-full shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  title="تغيير الصورة"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <button
                  onClick={handleRemove}
                  className="bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                  title="حذف الصورة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // منطقة رفع الصورة
        <div
          className={`relative w-full h-48 border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer ${
            dragActive
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500'
          } bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
            <ImageIcon className={`w-12 h-12 mb-4 ${
              dragActive ? 'text-primary-500' : 'text-gray-400 dark:text-gray-500'
            }`} />
            <p className={`text-lg font-medium mb-2 ${
              dragActive ? 'text-primary-700 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'
            }`}>
              {dragActive ? 'اتركها هنا' : 'اسحب الصورة هنا'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              أو انقر للاختيار من جهازك
            </p>
            <div className="text-xs text-gray-400 dark:text-gray-500">
              <p>الأنواع المدعومة: {acceptedTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')}</p>
              <p>الحد الأقصى: {maxSize}MB</p>
            </div>
          </div>
        </div>
      )}

      {/* رسالة الخطأ */}
      {error && (
        <div className="mt-3 flex items-center space-x-2 rtl:space-x-reverse text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* حقل الإدخال المخفي */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleChange}
        className="hidden"
      />
    </div>
  )
}

export default ImageUpload