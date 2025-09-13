// تصدير العميل الأساسي
export { supabase, type Database, type TypedSupabaseClient } from './client'

// تصدير خدمات المصادقة
export {
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  getCurrentSession,
  resetPassword,
  updatePassword,
  onAuthStateChange,
  type AuthResponse,
  type SignUpData,
  type SignInData
} from './auth'

// تصدير خدمات قاعدة البيانات
export {
  // خدمات المنتجات
  getProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  
  // خدمات الطلبات
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  
  // خدمات المستخدمين
  getUserProfile,
  updateUserProfile,
  
  // إحصائيات
  getStoreStats
} from './database'