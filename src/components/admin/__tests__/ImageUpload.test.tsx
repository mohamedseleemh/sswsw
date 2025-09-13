import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ImageUpload from '../ImageUpload'
import '@testing-library/jest-dom'

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'mocked-url')
global.URL.revokeObjectURL = jest.fn()

const mockOnUpload = jest.fn()
const mockOnRemove = jest.fn()

describe('ImageUpload', () => {
  beforeEach(() => {
    mockOnUpload.mockClear()
    mockOnRemove.mockClear()
    jest.clearAllMocks()
  })

  test('يعرض منطقة رفع الصور بشكل صحيح', () => {
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    expect(screen.getByText('اسحب الصورة هنا أو انقر للاختيار')).toBeInTheDocument()
    expect(screen.getByText('PNG, JPG, GIF حتى 10MB')).toBeInTheDocument()
    expect(screen.getByLabelText('رفع صورة')).toBeInTheDocument()
  })

  test('يقبل الملفات المسموحة', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText('رفع صورة')
    
    await user.upload(input, file)

    expect(mockOnUpload).toHaveBeenCalledWith(file)
  })

  test('يرفض الملفات غير المسموحة', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const file = new File(['test'], 'test.txt', { type: 'text/plain' })
    const input = screen.getByLabelText('رفع صورة')
    
    await user.upload(input, file)

    expect(screen.getByText('نوع الملف غير مدعوم. يرجى اختيار صورة صالحة.')).toBeInTheDocument()
    expect(mockOnUpload).not.toHaveBeenCalled()
  })

  test('يرفض الملفات الكبيرة الحجم', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
        maxSize={1024 * 1024} // 1MB
      />
    )

    // إنشاء ملف كبير (2MB)
    const largeFile = new File(['x'.repeat(2 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText('رفع صورة')
    
    await user.upload(input, largeFile)

    expect(screen.getByText('حجم الملف كبير جداً. الحد الأقصى 1 ميجابايت.')).toBeInTheDocument()
    expect(mockOnUpload).not.toHaveBeenCalled()
  })

  test('يعرض معاينة الصورة المرفوعة', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText('رفع صورة')
    
    await user.upload(input, file)

    await waitFor(() => {
      expect(screen.getByAltText('معاينة الصورة')).toBeInTheDocument()
      expect(screen.getByText('تغيير الصورة')).toBeInTheDocument()
      expect(screen.getByText('إزالة')).toBeInTheDocument()
    })
  })

  test('يعرض الصورة الحالية إذا تم تمريرها', () => {
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
        currentImage="https://example.com/image.jpg"
      />
    )

    expect(screen.getByAltText('الصورة الحالية')).toBeInTheDocument()
    expect(screen.getByText('تغيير الصورة')).toBeInTheDocument()
    expect(screen.getByText('إزالة')).toBeInTheDocument()
  })

  test('يحذف الصورة عند النقر على زر الإزالة', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
        currentImage="https://example.com/image.jpg"
      />
    )

    const removeButton = screen.getByText('إزالة')
    await user.click(removeButton)

    expect(mockOnRemove).toHaveBeenCalled()
  })

  test('يدعم السحب والإفلات', async () => {
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const dropZone = screen.getByText('اسحب الصورة هنا أو انقر للاختيار').closest('div')
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })

    // محاكاة السحب
    fireEvent.dragEnter(dropZone!)
    expect(dropZone).toHaveClass('border-blue-400')

    // محاكاة الإفلات
    fireEvent.drop(dropZone!, {
      dataTransfer: {
        files: [file]
      }
    })

    expect(mockOnUpload).toHaveBeenCalledWith(file)
  })

  test('يغير مظهر منطقة الإفلات عند السحب', () => {
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const dropZone = screen.getByText('اسحب الصورة هنا أو انقر للاختيار').closest('div')

    // عند دخول السحب
    fireEvent.dragEnter(dropZone!)
    expect(dropZone).toHaveClass('border-blue-400')
    expect(dropZone).toHaveClass('bg-blue-50')

    // عند مغادرة السحب
    fireEvent.dragLeave(dropZone!)
    expect(dropZone).not.toHaveClass('border-blue-400')
    expect(dropZone).not.toHaveClass('bg-blue-50')
  })

  test('يعرض رسالة خطأ مخصصة', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' })
    const input = screen.getByLabelText('رفع صورة')
    
    await user.upload(input, file)

    expect(screen.getByText('نوع الملف غير مدعوم. يرجى اختيار صورة صالحة.')).toBeInTheDocument()
    
    // التحقق من اختفاء رسالة الخطأ بعد فترة
    await waitFor(() => {
      expect(screen.queryByText('نوع الملف غير مدعوم. يرجى اختيار صورة صالحة.')).not.toBeInTheDocument()
    }, { timeout: 4000 })
  })

  test('يطبق الأنواع المقبولة المخصصة', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
        acceptedTypes={['image/png']}
      />
    )

    // ملف JPG (غير مقبول)
    const jpgFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText('رفع صورة')
    
    await user.upload(input, jpgFile)
    expect(mockOnUpload).not.toHaveBeenCalled()

    // ملف PNG (مقبول)
    const pngFile = new File(['test'], 'test.png', { type: 'image/png' })
    await user.upload(input, pngFile)
    expect(mockOnUpload).toHaveBeenCalledWith(pngFile)
  })

  test('يطبق الحد الأقصى للحجم المخصص', async () => {
    const user = userEvent.setup()
    
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
        maxSize={500 * 1024} // 500KB
      />
    )

    expect(screen.getByText('PNG, JPG, GIF حتى 500KB')).toBeInTheDocument()
  })

  test('يطبق className المخصص', () => {
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
        className="custom-class"
      />
    )

    const container = screen.getByText('اسحب الصورة هنا أو انقر للاختيار').closest('div')
    expect(container).toHaveClass('custom-class')
  })

  test('يمنع الأحداث الافتراضية للسحب والإفلات', () => {
    render(
      <ImageUpload 
        onUpload={mockOnUpload}
        onRemove={mockOnRemove}
      />
    )

    const dropZone = screen.getByText('اسحب الصورة هنا أو انقر للاختيار').closest('div')
    
    const dragOverEvent = new Event('dragover')
    const preventDefaultSpy = jest.spyOn(dragOverEvent, 'preventDefault')
    
    fireEvent(dropZone!, dragOverEvent)
    expect(preventDefaultSpy).toHaveBeenCalled()
  })
})