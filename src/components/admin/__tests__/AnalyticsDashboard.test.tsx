import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AnalyticsDashboard from '../AnalyticsDashboard'
import '@testing-library/jest-dom'

// البيانات ستأتي من قاعدة البيانات الحقيقية
const mockAnalyticsData = {
  totalRevenue: 0,
  totalOrders: 0,
  totalProducts: 0,
  totalCustomers: 0,
  revenueGrowth: 0,
  ordersGrowth: 0,
  productsGrowth: 0,
  customersGrowth: 0,
  monthlyRevenue: [],
  topProducts: [],
  ordersByStatus: [],
  customerSegments: []
}

describe('AnalyticsDashboard', () => {
  test('يعرض البطاقات الإحصائية الرئيسية', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    expect(screen.getByText('إجمالي الإيرادات')).toBeInTheDocument()
    expect(screen.getByText('15,000 ريال')).toBeInTheDocument()
    expect(screen.getByText('إجمالي الطلبات')).toBeInTheDocument()
    expect(screen.getByText('120')).toBeInTheDocument()
    expect(screen.getByText('إجمالي المنتجات')).toBeInTheDocument()
    expect(screen.getByText('45')).toBeInTheDocument()
    expect(screen.getByText('إجمالي العملاء')).toBeInTheDocument()
    expect(screen.getByText('89')).toBeInTheDocument()
  })

  test('يعرض نسب النمو بالألوان الصحيحة', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    // نمو إيجابي - أخضر
    expect(screen.getByText('+12.5%')).toHaveClass('text-green-600')
    expect(screen.getByText('+8.3%')).toHaveClass('text-green-600')
    expect(screen.getByText('+15.2%')).toHaveClass('text-green-600')
    expect(screen.getByText('+22.1%')).toHaveClass('text-green-600')
  })

  test('يعرض مخطط الإيرادات الشهرية', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    expect(screen.getByText('الإيرادات الشهرية')).toBeInTheDocument()
    expect(screen.getByText('يناير')).toBeInTheDocument()
    expect(screen.getByText('فبراير')).toBeInTheDocument()
    expect(screen.getByText('مارس')).toBeInTheDocument()
    expect(screen.getByText('أبريل')).toBeInTheDocument()
    expect(screen.getByText('مايو')).toBeInTheDocument()
  })

  test('يعرض قائمة أفضل المنتجات مبيعاً', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    expect(screen.getByText('أفضل المنتجات مبيعاً')).toBeInTheDocument()
    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.getByText('45 مبيعة')).toBeInTheDocument()
    expect(screen.getByText('2,250 ريال')).toBeInTheDocument()
    expect(screen.getByText('كريم مرطب')).toBeInTheDocument()
    expect(screen.getByText('38 مبيعة')).toBeInTheDocument()
  })

  test('يعرض توزيع الطلبات حسب الحالة', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    expect(screen.getByText('توزيع الطلبات حسب الحالة')).toBeInTheDocument()
    expect(screen.getByText('مسلم')).toBeInTheDocument()
    expect(screen.getByText('65 طلب')).toBeInTheDocument()
    expect(screen.getByText('54.2%')).toBeInTheDocument()
    expect(screen.getByText('قيد التحضير')).toBeInTheDocument()
    expect(screen.getByText('25 طلب')).toBeInTheDocument()
  })

  test('يعرض تقسيم العملاء', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    expect(screen.getByText('تقسيم العملاء')).toBeInTheDocument()
    expect(screen.getByText('عملاء جدد')).toBeInTheDocument()
    expect(screen.getByText('35 عميل')).toBeInTheDocument()
    expect(screen.getByText('39.3%')).toBeInTheDocument()
    expect(screen.getByText('عملاء متكررون')).toBeInTheDocument()
    expect(screen.getByText('40 عميل')).toBeInTheDocument()
  })

  test('يعرض أيقونات مناسبة لكل قسم', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    // التحقق من وجود الأيقونات
    expect(screen.getByLabelText('إيقونة الإيرادات')).toBeInTheDocument()
    expect(screen.getByLabelText('إيقونة الطلبات')).toBeInTheDocument()
    expect(screen.getByLabelText('إيقونة المنتجات')).toBeInTheDocument()
    expect(screen.getByLabelText('إيقونة العملاء')).toBeInTheDocument()
  })

  test('يعرض الألوان المناسبة لحالات الطلبات', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    // مسلم - أخضر
    const deliveredBar = screen.getByTestId('status-bar-مسلم')
    expect(deliveredBar).toHaveClass('bg-green-500')

    // قيد التحضير - أصفر
    const preparingBar = screen.getByTestId('status-bar-قيد التحضير')
    expect(preparingBar).toHaveClass('bg-yellow-500')

    // مؤكد - أزرق
    const confirmedBar = screen.getByTestId('status-bar-مؤكد')
    expect(confirmedBar).toHaveClass('bg-blue-500')

    // معلق - أحمر
    const pendingBar = screen.getByTestId('status-bar-معلق')
    expect(pendingBar).toHaveClass('bg-red-500')
  })

  test('يحسب النسب المئوية بشكل صحيح', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    // التحقق من عرض النسب المئوية الصحيحة
    expect(screen.getByText('54.2%')).toBeInTheDocument() // مسلم
    expect(screen.getByText('20.8%')).toBeInTheDocument() // قيد التحضير
    expect(screen.getByText('16.7%')).toBeInTheDocument() // مؤكد
    expect(screen.getByText('8.3%')).toBeInTheDocument()  // معلق
  })

  test('يعرض تنسيق العملة بشكل صحيح', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    expect(screen.getByText('15,000 ريال')).toBeInTheDocument()
    expect(screen.getByText('2,250 ريال')).toBeInTheDocument()
    expect(screen.getByText('1,520 ريال')).toBeInTheDocument()
    expect(screen.getByText('960 ريال')).toBeInTheDocument()
  })

  test('يعرض ترتيب المنتجات حسب المبيعات', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    const productElements = screen.getAllByTestId(/^product-/)
    
    // التحقق من ترتيب المنتجات (الأعلى مبيعاً أولاً)
    expect(productElements[0]).toHaveTextContent('سيروم فيتامين سي')
    expect(productElements[1]).toHaveTextContent('كريم مرطب')
    expect(productElements[2]).toHaveTextContent('غسول الوجه')
    expect(productElements[3]).toHaveTextContent('واقي الشمس')
    expect(productElements[4]).toHaveTextContent('تونر الوجه')
  })

  test('يعرض مؤشرات الأداء بتنسيق مناسب', () => {
    render(<AnalyticsDashboard data={mockAnalyticsData} />)

    // التحقق من تنسيق الأرقام
    expect(screen.getByText('120')).toBeInTheDocument() // الطلبات
    expect(screen.getByText('45')).toBeInTheDocument()  // المنتجات
    expect(screen.getByText('89')).toBeInTheDocument()  // العملاء
  })

  test('يتعامل مع البيانات الفارغة بشكل صحيح', () => {
    const emptyData = {
      totalRevenue: 0,
      totalOrders: 0,
      totalProducts: 0,
      totalCustomers: 0,
      revenueGrowth: 0,
      ordersGrowth: 0,
      productsGrowth: 0,
      customersGrowth: 0,
      monthlyRevenue: [],
      topProducts: [],
      ordersByStatus: [],
      customerSegments: []
    }

    render(<AnalyticsDashboard data={emptyData} />)

    expect(screen.getByText('0 ريال')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})