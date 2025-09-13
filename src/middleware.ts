import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // التحقق من المسارات الإدارية
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // السماح بالوصول لصفحة تسجيل الدخول
    if (request.nextUrl.pathname === '/admin/login') {
      return NextResponse.next()
    }

    // التحقق من وجود token المصادقة في الكوكيز
    const authToken = request.cookies.get('adminAuth')?.value
    
    // إذا لم يكن هناك token، إعادة توجيه لصفحة تسجيل الدخول
    if (!authToken || authToken !== 'true') {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*'
  ]
}