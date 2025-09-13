import { supabase } from './client'
import type { Database } from './client'

type Product = Database['public']['Tables']['products']['Row']
type ProductInsert = Database['public']['Tables']['products']['Insert']
type ProductUpdate = Database['public']['Tables']['products']['Update']

type Order = Database['public']['Tables']['orders']['Row']
type OrderInsert = Database['public']['Tables']['orders']['Insert']
type OrderUpdate = Database['public']['Tables']['orders']['Update']

type User = Database['public']['Tables']['users']['Row']
type UserInsert = Database['public']['Tables']['users']['Insert']
type UserUpdate = Database['public']['Tables']['users']['Update']

// ===== خدمات المنتجات =====

/**
 * الحصول على جميع المنتجات
 */
export async function getProducts(): Promise<{ data: Product[] | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * الحصول على منتج بواسطة المعرف
 */
export async function getProductById(id: string): Promise<{ data: Product | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * البحث في المنتجات
 */
export async function searchProducts(query: string): Promise<{ data: Product[] | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * الحصول على المنتجات حسب الفئة
 */
export async function getProductsByCategory(category: string): Promise<{ data: Product[] | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false })

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * إضافة منتج جديد
 */
export async function createProduct(product: ProductInsert): Promise<{ data: Product | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * تحديث منتج
 */
export async function updateProduct(id: string, updates: ProductUpdate): Promise<{ data: Product | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * حذف منتج
 */
export async function deleteProduct(id: string): Promise<{ error: any }> {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    return { error }
  } catch (error) {
    return { error }
  }
}

// ===== خدمات الطلبات =====

/**
 * إنشاء طلب جديد
 */
export async function createOrder(order: OrderInsert): Promise<{ data: Order | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('orders')
      .insert(order)
      .select()
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * الحصول على طلبات المستخدم
 */
export async function getUserOrders(userId: string): Promise<{ data: Order[] | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * الحصول على جميع الطلبات (للإدارة)
 */
export async function getAllOrders(): Promise<{ data: Order[] | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * تحديث حالة الطلب
 */
export async function updateOrderStatus(id: string, status: string): Promise<{ data: Order | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

// ===== خدمات المستخدمين =====

/**
 * الحصول على بيانات المستخدم
 */
export async function getUserProfile(userId: string): Promise<{ data: User | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * تحديث بيانات المستخدم
 */
export async function updateUserProfile(userId: string, updates: UserUpdate): Promise<{ data: User | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()

    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

// ===== إحصائيات عامة =====

/**
 * الحصول على إحصائيات المتجر
 */
export async function getStoreStats(): Promise<{
  totalProducts: number
  totalOrders: number
  totalUsers: number
  error: any
}> {
  try {
    const [productsResult, ordersResult, usersResult] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('users').select('id', { count: 'exact', head: true })
    ])

    return {
      totalProducts: productsResult.count || 0,
      totalOrders: ordersResult.count || 0,
      totalUsers: usersResult.count || 0,
      error: null
    }
  } catch (error) {
    return {
      totalProducts: 0,
      totalOrders: 0,
      totalUsers: 0,
      error
    }
  }
}