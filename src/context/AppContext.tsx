'use client'

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { toast } from 'react-hot-toast'
import {
  getProducts,
  searchProducts,
  getProductsByCategory,
  type Database
} from '@/services/supabase'

type Product = Database['public']['Tables']['products']['Row']

interface AppState {
  // المنتجات
  products: Product[]
  filteredProducts: Product[]
  categories: string[]
  selectedCategory: string | null
  searchQuery: string
  
  // حالات التحميل
  loading: {
    products: boolean
    search: boolean
  }
  
  // الأخطاء
  errors: {
    products: string | null
    search: string | null
  }
  
  // واجهة المستخدم
  ui: {
    sidebarOpen: boolean
    theme: 'light' | 'dark'
    language: 'ar' | 'en'
  }
}

type AppAction =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'SET_FILTERED_PRODUCTS'; payload: Product[] }
  | { type: 'SET_CATEGORIES'; payload: string[] }
  | { type: 'SET_SELECTED_CATEGORY'; payload: string | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_LOADING'; payload: { key: keyof AppState['loading']; value: boolean } }
  | { type: 'SET_ERROR'; payload: { key: keyof AppState['errors']; value: string | null } }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'SET_LANGUAGE'; payload: 'ar' | 'en' }
  | { type: 'RESET_FILTERS' }

interface AppContextType {
  state: AppState
  // المنتجات
  loadProducts: () => Promise<void>
  searchProducts: (query: string) => Promise<void>
  filterByCategory: (category: string | null) => void
  resetFilters: () => void
  
  // واجهة المستخدم
  toggleSidebar: () => void
  setTheme: (theme: 'light' | 'dark') => void
  setLanguage: (language: 'ar' | 'en') => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const initialState: AppState = {
  products: [],
  filteredProducts: [],
  categories: [],
  selectedCategory: null,
  searchQuery: '',
  loading: {
    products: false,
    search: false
  },
  errors: {
    products: null,
    search: null
  },
  ui: {
    sidebarOpen: false,
    theme: 'light',
    language: 'ar'
  }
}

/**
 * استخراج الفئات من المنتجات
 */
function extractCategories(products: Product[]): string[] {
  const categories = products.map(product => product.category)
  return Array.from(new Set(categories)).filter(Boolean)
}

/**
 * تصفية المنتجات حسب الفئة والبحث
 */
function filterProducts(products: Product[], category: string | null, searchQuery: string): Product[] {
  let filtered = products
  
  // تصفية حسب الفئة
  if (category) {
    filtered = filtered.filter(product => product.category === category)
  }
  
  // تصفية حسب البحث
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim()
    filtered = filtered.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    )
  }
  
  return filtered
}

/**
 * مخفض التطبيق
 */
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PRODUCTS': {
      const products = action.payload
      const categories = extractCategories(products)
      const filteredProducts = filterProducts(products, state.selectedCategory, state.searchQuery)
      
      return {
        ...state,
        products,
        categories,
        filteredProducts
      }
    }
    
    case 'SET_FILTERED_PRODUCTS':
      return {
        ...state,
        filteredProducts: action.payload
      }
    
    case 'SET_CATEGORIES':
      return {
        ...state,
        categories: action.payload
      }
    
    case 'SET_SELECTED_CATEGORY': {
      const selectedCategory = action.payload
      const filteredProducts = filterProducts(state.products, selectedCategory, state.searchQuery)
      
      return {
        ...state,
        selectedCategory,
        filteredProducts
      }
    }
    
    case 'SET_SEARCH_QUERY': {
      const searchQuery = action.payload
      const filteredProducts = filterProducts(state.products, state.selectedCategory, searchQuery)
      
      return {
        ...state,
        searchQuery,
        filteredProducts
      }
    }
    
    case 'SET_LOADING':
      return {
        ...state,
        loading: {
          ...state.loading,
          [action.payload.key]: action.payload.value
        }
      }
    
    case 'SET_ERROR':
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.key]: action.payload.value
        }
      }
    
    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        ui: {
          ...state.ui,
          sidebarOpen: !state.ui.sidebarOpen
        }
      }
    
    case 'SET_THEME':
      return {
        ...state,
        ui: {
          ...state.ui,
          theme: action.payload
        }
      }
    
    case 'SET_LANGUAGE':
      return {
        ...state,
        ui: {
          ...state.ui,
          language: action.payload
        }
      }
    
    case 'RESET_FILTERS': {
      const filteredProducts = state.products
      
      return {
        ...state,
        selectedCategory: null,
        searchQuery: '',
        filteredProducts
      }
    }
    
    default:
      return state
  }
}

interface AppProviderProps {
  children: ReactNode
}

/**
 * مزود سياق التطبيق
 */
export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // تحميل الإعدادات من التخزين المحلي
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('seeen-theme') as 'light' | 'dark'
      const savedLanguage = localStorage.getItem('seeen-language') as 'ar' | 'en'
      
      if (savedTheme) {
        dispatch({ type: 'SET_THEME', payload: savedTheme })
      }
      
      if (savedLanguage) {
        dispatch({ type: 'SET_LANGUAGE', payload: savedLanguage })
      }
    } catch (error) {
      console.error('Error loading settings from localStorage:', error)
    }
  }, [])

  // حفظ الإعدادات في التخزين المحلي
  useEffect(() => {
    localStorage.setItem('seeen-theme', state.ui.theme)
    localStorage.setItem('seeen-language', state.ui.language)
  }, [state.ui.theme, state.ui.language])

  /**
   * تحميل المنتجات
   */
  const loadProducts = async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: { key: 'products', value: true } })
    dispatch({ type: 'SET_ERROR', payload: { key: 'products', value: null } })
    
    try {
      const { data, error } = await getProducts()
      
      if (error) {
        throw new Error(error.message || 'فشل في تحميل المنتجات')
      }
      
      if (data) {
        dispatch({ type: 'SET_PRODUCTS', payload: data })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'فشل في تحميل المنتجات'
      dispatch({ type: 'SET_ERROR', payload: { key: 'products', value: errorMessage } })
      toast.error(errorMessage)
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'products', value: false } })
    }
  }

  /**
   * البحث في المنتجات
   */
  const handleSearchProducts = async (query: string): Promise<void> => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query })
    
    if (!query.trim()) {
      return
    }
    
    dispatch({ type: 'SET_LOADING', payload: { key: 'search', value: true } })
    dispatch({ type: 'SET_ERROR', payload: { key: 'search', value: null } })
    
    try {
      const { data, error } = await searchProducts(query)
      
      if (error) {
        throw new Error(error.message || 'فشل في البحث')
      }
      
      if (data) {
        dispatch({ type: 'SET_FILTERED_PRODUCTS', payload: data })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'فشل في البحث'
      dispatch({ type: 'SET_ERROR', payload: { key: 'search', value: errorMessage } })
      toast.error(errorMessage)
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'search', value: false } })
    }
  }

  /**
   * تصفية حسب الفئة
   */
  const filterByCategory = (category: string | null): void => {
    dispatch({ type: 'SET_SELECTED_CATEGORY', payload: category })
  }

  /**
   * إعادة تعيين التصفية
   */
  const resetFilters = (): void => {
    dispatch({ type: 'RESET_FILTERS' })
  }

  /**
   * تبديل الشريط الجانبي
   */
  const toggleSidebar = (): void => {
    dispatch({ type: 'TOGGLE_SIDEBAR' })
  }

  /**
   * تعيين المظهر
   */
  const setTheme = (theme: 'light' | 'dark'): void => {
    dispatch({ type: 'SET_THEME', payload: theme })
  }

  /**
   * تعيين اللغة
   */
  const setLanguage = (language: 'ar' | 'en'): void => {
    dispatch({ type: 'SET_LANGUAGE', payload: language })
  }

  const value: AppContextType = {
    state,
    loadProducts,
    searchProducts: handleSearchProducts,
    filterByCategory,
    resetFilters,
    toggleSidebar,
    setTheme,
    setLanguage
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

/**
 * Hook لاستخدام سياق التطبيق
 */
export function useApp(): AppContextType {
  const context = useContext(AppContext)
  
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  
  return context
}

export default AppContext