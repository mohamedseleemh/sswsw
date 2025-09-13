import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductManager, { Product } from '../ProductManager'
import '@testing-library/jest-dom'

// البيانات ستأتي من قاعدة البيانات الحقيقية
const mockProducts: Product[] = []

const mockOnProductUpdate = jest.fn()

describe('ProductManager', () => {
  beforeEach(() => {
    mockOnProductUpdate.mockClear()
  })

  test('يعرض قائمة المنتجات بشكل صحيح', () => {
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.getByText('كريم مرطب')).toBeInTheDocument()
    expect(screen.getByText('150 ريال')).toBeInTheDocument()
    expect(screen.getByText('80 ريال')).toBeInTheDocument()
  })

  test('يعرض إحصائيات المنتجات', () => {
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    expect(screen.getByText('إجمالي المنتجات')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('المنتجات النشطة')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  test('يفتح نموذج إضافة منتج جديد', async () => {
    const user = userEvent.setup()
    
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    const addButton = screen.getByText('إضافة منتج جديد')
    await user.click(addButton)

    expect(screen.getByText('إضافة منتج')).toBeInTheDocument()
    expect(screen.getByLabelText('اسم المنتج')).toBeInTheDocument()
    expect(screen.getByLabelText('السعر (ريال)')).toBeInTheDocument()
  })

  test('يقوم بتصفية المنتجات حسب البحث', async () => {
    const user = userEvent.setup()
    
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    const searchInput = screen.getByPlaceholderText('البحث في المنتجات...')
    await user.type(searchInput, 'سيروم')

    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.queryByText('كريم مرطب')).not.toBeInTheDocument()
  })

  test('يقوم بتصفية المنتجات حسب الحالة', async () => {
    const user = userEvent.setup()
    
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    const statusFilter = screen.getByDisplayValue('الكل')
    await user.selectOptions(statusFilter, 'active')

    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.queryByText('كريم مرطب')).not.toBeInTheDocument()
  })

  test('يعرض تحذير للمنتجات منخفضة المخزون', () => {
    const lowStockProduct: Product = {
      id: '3',
      name: 'منتج منخفض المخزون',
      price: 100,
      stock: 2,
      sales: 5,
      status: 'active'
    }

    render(
      <ProductManager 
        products={[lowStockProduct]} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    expect(screen.getByText('2 قطعة')).toHaveClass('text-yellow-600')
  })

  test('يعرض تحذير للمنتجات نفدت من المخزون', () => {
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    expect(screen.getByText('0 قطعة')).toHaveClass('text-red-600')
  })

  test('يفتح نموذج تعديل المنتج', async () => {
    const user = userEvent.setup()
    
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    const editButtons = screen.getAllByText('تعديل')
    await user.click(editButtons[0])

    expect(screen.getByText('تعديل المنتج')).toBeInTheDocument()
    expect(screen.getByDisplayValue('سيروم فيتامين سي')).toBeInTheDocument()
  })

  test('يعرض الصورة عند توفرها', () => {
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    const productImage = screen.getByAltText('سيروم فيتامين سي')
    expect(productImage).toBeInTheDocument()
    expect(productImage).toHaveAttribute('src', '/test-image.jpg')
  })
})

// اختبارات نموذج المنتج
describe('ProductForm', () => {
  test('يملأ النموذج بالبيانات الأولية عند التعديل', () => {
    render(
      <ProductManager 
        products={mockProducts} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    // فتح نموذج التعديل
    const editButtons = screen.getAllByText('تعديل')
    fireEvent.click(editButtons[0])

    expect(screen.getByDisplayValue('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.getByDisplayValue('150')).toBeInTheDocument()
    expect(screen.getByDisplayValue('25')).toBeInTheDocument()
  })

  test('يتطلب ملء الحقول الإجبارية', async () => {
    const user = userEvent.setup()
    
    render(
      <ProductManager 
        products={[]} 
        onProductUpdate={mockOnProductUpdate}
      />
    )

    // فتح نموذج الإضافة
    const addButton = screen.getByText('إضافة منتج جديد')
    await user.click(addButton)

    // محاولة الإرسال بدون ملء البيانات
    const submitButton = screen.getByText('إضافة المنتج')
    await user.click(submitButton)

    // التحقق من وجود رسائل التحقق
    const nameInput = screen.getByLabelText('اسم المنتج')
    expect(nameInput).toBeRequired()
  })
})