import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import OrderManager from '../OrderManager'
import '@testing-library/jest-dom'

// تعريف نوع الطلب
interface Order {
  id: string
  customerName: string
  product: string
  quantity: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'delivered'
  date: string
}

// البيانات ستأتي من قاعدة البيانات الحقيقية
const mockOrders: Order[] = []

const mockOnOrderUpdate = jest.fn()

describe('OrderManager', () => {
  beforeEach(() => {
    mockOnOrderUpdate.mockClear()
  })

  test('يعرض قائمة الطلبات بشكل صحيح', () => {
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    expect(screen.getByText('أحمد محمد')).toBeInTheDocument()
    expect(screen.getByText('فاطمة علي')).toBeInTheDocument()
    expect(screen.getByText('محمد سالم')).toBeInTheDocument()
    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
  })

  test('يعرض إحصائيات الطلبات', () => {
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    expect(screen.getByText('إجمالي الطلبات')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('الطلبات المعلقة')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  test('يقوم بتصفية الطلبات حسب البحث', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    const searchInput = screen.getByPlaceholderText('البحث في الطلبات...')
    await user.type(searchInput, 'أحمد')

    expect(screen.getByText('أحمد محمد')).toBeInTheDocument()
    expect(screen.queryByText('فاطمة علي')).not.toBeInTheDocument()
  })

  test('يقوم بتصفية الطلبات حسب الحالة', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    const statusFilter = screen.getByDisplayValue('الكل')
    await user.selectOptions(statusFilter, 'delivered')

    expect(screen.getByText('فاطمة علي')).toBeInTheDocument()
    expect(screen.queryByText('أحمد محمد')).not.toBeInTheDocument()
  })

  test('يعرض الألوان الصحيحة لحالات الطلبات', () => {
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    // طلب معلق - أصفر
    const pendingStatus = screen.getByText('معلق')
    expect(pendingStatus).toHaveClass('bg-yellow-100')

    // طلب مسلم - أخضر
    const deliveredStatus = screen.getByText('مسلم')
    expect(deliveredStatus).toHaveClass('bg-green-100')

    // طلب مؤكد - أزرق
    const confirmedStatus = screen.getByText('مؤكد')
    expect(confirmedStatus).toHaveClass('bg-blue-100')
  })

  test('يحسب إجمالي الإيرادات بشكل صحيح', () => {
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    // إجمالي الإيرادات = 300 + 80 + 150 = 530
    expect(screen.getByText('530 ريال')).toBeInTheDocument()
  })

  test('يفتح تفاصيل الطلب عند النقر على زر التفاصيل', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    const detailsButtons = screen.getAllByText('تفاصيل')
    await user.click(detailsButtons[0])

    expect(screen.getByText('تفاصيل الطلب')).toBeInTheDocument()
    expect(screen.getByText('رقم الطلب: 1')).toBeInTheDocument()
  })

  test('يغير حالة الطلب عند التحديث', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    // البحث عن dropdown الحالة للطلب الأول
    const statusDropdowns = screen.getAllByDisplayValue('معلق')
    await user.selectOptions(statusDropdowns[0], 'confirmed')

    expect(mockOnOrderUpdate).toHaveBeenCalled()
  })

  test('يحذف الطلب عند النقر على زر الحذف', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    const deleteButtons = screen.getAllByLabelText('حذف الطلب')
    await user.click(deleteButtons[0])

    expect(mockOnOrderUpdate).toHaveBeenCalled()
  })

  test('يعرض رسالة عدم وجود طلبات عند القائمة فارغة', () => {
    render(
      <OrderManager 
        orders={[]} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    expect(screen.getByText('لا توجد طلبات')).toBeInTheDocument()
  })

  test('يعرض رسالة عدم وجود نتائج عند التصفية', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    const searchInput = screen.getByPlaceholderText('البحث في الطلبات...')
    await user.type(searchInput, 'اسم غير موجود')

    expect(screen.getByText('لا توجد طلبات تطابق البحث')).toBeInTheDocument()
  })

  test('يعرض تفاصيل الطلب بشكل صحيح', async () => {
    const user = userEvent.setup()
    
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    const detailsButtons = screen.getAllByText('تفاصيل')
    await user.click(detailsButtons[0])

    expect(screen.getByText('اسم العميل: أحمد محمد')).toBeInTheDocument()
    expect(screen.getByText('المنتج: سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.getByText('الكمية: 2')).toBeInTheDocument()
    expect(screen.getByText('الإجمالي: 300 ريال')).toBeInTheDocument()
  })

  test('يحسب معدل نجاح الطلبات بشكل صحيح', () => {
    render(
      <OrderManager 
        orders={mockOrders} 
        onOrderUpdate={mockOnOrderUpdate}
      />
    )

    // طلب واحد مسلم من أصل 3 طلبات = 33.33%
    expect(screen.getByText('33%')).toBeInTheDocument()
  })
})