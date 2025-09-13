import { create } from 'zustand'
import { persist, subscribeWithSelector } from 'zustand/middleware'
import type { Product, CartItem, User, Notification } from '@/types'

// Error handling types
interface AppError {
  id: string
  message: string
  type: 'error' | 'warning' | 'info'
  timestamp: Date
  context?: string
}

// Loading states
interface LoadingState {
  [key: string]: boolean
}

// Cart Store
interface CartStore {
  items: CartItem[]
  total: number
  isLoading: boolean
  error: string | null
  addItem: (product: Product, quantity?: number) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  clearCart: () => void
  getItemCount: () => number
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useCart = create<CartStore>()(persist(
  subscribeWithSelector((set, get) => ({
    items: [],
    total: 0,
    isLoading: false,
    error: null,
    
    setLoading: (loading: boolean) => set({ isLoading: loading }),
    setError: (error: string | null) => set({ error }),
    
    addItem: async (product: Product, quantity = 1) => {
      try {
        set({ isLoading: true, error: null })
        
        const items = get().items
        const existingItem = items.find(item => item.id === product.id)
        
        if (existingItem) {
          set({
            items: items.map(item => 
              item.id === product.id 
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          })
        } else {
          set({
            items: [...items, { ...product, quantity }]
          })
        }
        
        // Update total
        const newItems = get().items
        const newTotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        set({ total: newTotal })
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 300))
        
      } catch (error) {
        set({ error: 'فشل في إضافة المنتج إلى السلة' })
        console.error('Error adding item to cart:', error)
      } finally {
        set({ isLoading: false })
      }
    },
    
    removeItem: async (productId: string) => {
      try {
        set({ isLoading: true, error: null })
        
        const items = get().items.filter(item => item.id !== productId)
        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        set({ items, total })
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 200))
        
      } catch (error) {
        set({ error: 'فشل في حذف المنتج من السلة' })
        console.error('Error removing item from cart:', error)
      } finally {
        set({ isLoading: false })
      }
    },
    
    updateQuantity: async (productId: string, quantity: number) => {
      try {
        set({ isLoading: true, error: null })
        
        if (quantity <= 0) {
          await get().removeItem(productId)
          return
        }
        
        const items = get().items.map(item => 
          item.id === productId ? { ...item, quantity } : item
        )
        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        set({ items, total })
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 200))
        
      } catch (error) {
        set({ error: 'فشل في تحديث كمية المنتج' })
        console.error('Error updating item quantity:', error)
      } finally {
        set({ isLoading: false })
      }
    },
    
    clearCart: () => set({ items: [], total: 0, error: null }),
    
    getItemCount: () => {
      return get().items.reduce((count, item) => count + item.quantity, 0)
    }
  })),
  {
    name: 'cart-storage'
  }
))

// User Store
interface UserStore {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
  updateProfile: (updates: Partial<User>) => void
}

export const useUser = create<UserStore>()(persist(
  (set, get) => ({
    user: null,
    isAuthenticated: false,
    
    login: (user: User) => {
      set({ user, isAuthenticated: true })
    },
    
    logout: () => {
      set({ user: null, isAuthenticated: false })
    },
    
    updateProfile: (updates: Partial<User>) => {
      const currentUser = get().user
      if (currentUser) {
        set({ user: { ...currentUser, ...updates } })
      }
    }
  }),
  {
    name: 'user-storage'
  }
))

// Notifications Store
interface NotificationStore {
  notifications: Notification[]
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
}

export const useNotifications = create<NotificationStore>()(
  (set, get) => ({
    notifications: [],
    
    addNotification: (notification) => {
      const id = Math.random().toString(36).substr(2, 9)
      const newNotification = { ...notification, id }
      
      set({ 
        notifications: [...get().notifications, newNotification] 
      })
      
      // Auto remove after duration
      if (notification.duration !== 0) {
        setTimeout(() => {
          get().removeNotification(id)
        }, notification.duration || 5000)
      }
    },
    
    removeNotification: (id: string) => {
      set({ 
        notifications: get().notifications.filter(n => n.id !== id) 
      })
    },
    
    clearNotifications: () => set({ notifications: [] })
  })
)

// Error Store
interface ErrorStore {
  errors: AppError[]
  addError: (error: Omit<AppError, 'id' | 'timestamp'>) => void
  removeError: (id: string) => void
  clearErrors: () => void
}

export const useErrors = create<ErrorStore>()(
  (set, get) => ({
    errors: [],
    
    addError: (error) => {
      const id = Math.random().toString(36).substr(2, 9)
      const newError: AppError = {
        ...error,
        id,
        timestamp: new Date()
      }
      
      set({ errors: [...get().errors, newError] })
      
      // Auto remove error after 10 seconds
      setTimeout(() => {
        get().removeError(id)
      }, 10000)
    },
    
    removeError: (id: string) => {
      set({ errors: get().errors.filter(e => e.id !== id) })
    },
    
    clearErrors: () => set({ errors: [] })
  })
)

// UI Store
interface UIStore {
  theme: 'light' | 'dark'
  sidebarOpen: boolean
  loadingStates: LoadingState
  toggleTheme: () => void
  setSidebarOpen: (open: boolean) => void
  setLoading: (key: string, loading: boolean) => void
  isLoading: (key: string) => boolean
  clearLoadingStates: () => void
}

export const useUI = create<UIStore>()(persist(
  (set, get) => ({
    theme: 'light',
    sidebarOpen: false,
    loadingStates: {},

    toggleTheme: () => {
      set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' }))
    },

    setSidebarOpen: (open: boolean) => {
      set({ sidebarOpen: open })
    },

    setLoading: (key: string, loading: boolean) => {
      set((state) => ({
        loadingStates: {
          ...state.loadingStates,
          [key]: loading
        }
      }))
    },

    isLoading: (key: string) => {
      return get().loadingStates[key] || false
    },

    clearLoadingStates: () => set({ loadingStates: {} })
  }),
  {
    name: 'ui-storage',
    partialize: (state) => ({ theme: state.theme }) // Only persist theme
  }
))

// Toast functionality using notifications store
export const useToast = () => {
  const { addNotification } = useNotifications()
  
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    addNotification({
      message,
      type,
      duration: 5000
    })
  }
  
  const showSuccess = (message: string) => showToast(message, 'success')
  const showError = (message: string) => showToast(message, 'error')
  const showWarning = (message: string) => showToast(message, 'warning')
  const showInfo = (message: string) => showToast(message, 'info')
  
  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}