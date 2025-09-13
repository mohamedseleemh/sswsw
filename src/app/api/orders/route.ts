import { NextRequest, NextResponse } from 'next/server'

interface OrderData {
  customerName: string
  customerPhone: string
  customerEmail: string
  customerAddress: string
  customerCity: string
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
    image: string
  }>
  total: number
  paymentMethod: string
  notes?: string
}

// In-memory storage for demo purposes
// In production, this would be a database
let orders: any[] = []

export async function POST(request: NextRequest) {
  try {
    const orderData: OrderData = await request.json()
    
    // Generate order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // Create order object
    const newOrder = {
      id: orderId,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerEmail: orderData.customerEmail,
      customerAddress: orderData.customerAddress,
      customerCity: orderData.customerCity,
      items: orderData.items,
      total: orderData.total,
      paymentMethod: orderData.paymentMethod,
      notes: orderData.notes || '',
      status: 'pending',
      orderDate: new Date().toISOString(),
      paymentStatus: 'pending'
    }
    
    // Save order (in production, save to database)
    orders.push(newOrder)
    
    // Log order for admin notification
    console.log('🎂 طلب جديد تم استلامه:', {
      orderId,
      customer: orderData.customerName,
      total: orderData.total,
      items: orderData.items.length
    })
    
    return NextResponse.json({
      success: true,
      orderId,
      message: 'تم إرسال طلبك بنجاح! سيتم التواصل معك قريباً'
    })
    
  } catch (error) {
    console.error('خطأ في معالجة الطلب:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى' 
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      orders: orders.reverse() // Show newest first
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'خطأ في جلب الطلبات' },
      { status: 500 }
    )
  }
}