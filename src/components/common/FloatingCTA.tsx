"use client"

import { ShoppingBag } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/store/useStore'
import { formatCurrency } from '@/utils/helpers'

const FloatingCTA = () => {
  const router = useRouter()
  const { items, total } = useCart((s) => ({ items: s.items, total: s.total }))
  const count = items.reduce((n, i) => n + i.quantity, 0)

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
      <button
        onClick={() => router.push('/checkout')}
        className="w-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 text-white rounded-2xl shadow-2xl px-5 py-4 flex items-center justify-between active:scale-[0.99] transition-all"
        aria-label="الانتقال إلى الدفع"
      >
        <div className="flex items-center gap-3">
          <span className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/20">
            <ShoppingBag className="w-6 h-6" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 text-xs bg-white text-rose-600 rounded-full font-bold flex items-center justify-center">{count}</span>
            )}
          </span>
          <div className="text-left">
            <p className="font-bold">أكملي الطلب الآن</p>
            <p className="text-xs opacity-90">المجموع: {formatCurrency(total || 0, 'EGP')}</p>
          </div>
        </div>
        <span className="font-bold">إتمام الشراء</span>
      </button>
    </div>
  )
}

export default FloatingCTA
