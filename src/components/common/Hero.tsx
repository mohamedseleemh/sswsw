"use client"

import { useState, useEffect } from 'react'
import { Star, Heart, ShoppingCart, Clock, Sparkles } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/Button'
import { useCart, useNotifications } from '@/store/useStore'

const Hero = () => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const { addItem } = useCart()
  const { addNotification } = useNotifications()

  const handleOrderNow = () => {
    const product = {
      id: '1',
      name: 'سيروم فيتامين E من سندرين',
      price: 350,
      image: '/serum-product.svg',
      quantity: 1
    }
    
    addItem(product)
    addNotification({
      type: 'success',
      title: 'نجح!',
      message: 'تم إضافة المنتج إلى السلة بنجاح!',
      timestamp: new Date()
    })
  }

  return (
    <section id="home" className="relative min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 pt-20 pb-16 section-padding overflow-hidden scroll-mt-24">
      <div className="container-custom relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className={`space-y-8 ${isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
            {/* Title */}
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white font-display leading-tight">
                <span className="bg-gradient-to-r from-rose-500 via-purple-500 to-gold-500 bg-clip-text text-transparent">
                  سين
                </span>
                <br />
                <span className="text-gray-800 dark:text-white">للجمال الطبيعي 💖</span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                اكتشفي سر العناية الأنثوية مع سيروم فيتامين E برائحة رقيقة ولمسة مخملية تمنحك تألقًا طبيعيًا 🌺
              </p>
            </div>

            {/* Features */}
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border border-rose-100 shadow-sm">
                <Heart className="w-4 h-4 text-rose-500" />
                <span className="text-sm font-medium text-gray-700">طبيعي 100%</span>
              </div>
              <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border border-purple-100 shadow-sm">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium text-gray-700">آمن للاستخدام</span>
              </div>
              <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border border-gold-100 shadow-sm">
                <Clock className="w-4 h-4 text-gold-500" />
                <span className="text-sm font-medium text-gray-700">نتائج سريعة</span>
              </div>
            </div>

            {/* Price & Rating */}
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
              <div>
                <div className="flex items-center space-x-1 rtl:space-x-reverse mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-gold-400 text-gold-400" />
                  ))}
                  <span className="text-sm text-gray-600 dark:text-gray-400 mr-2">(4.9/5)</span>
                </div>
                <div className="flex items-baseline space-x-2 rtl:space-x-reverse">
                  <span className="text-3xl font-bold text-rose-600 dark:text-rose-400">350</span>
                  <span className="text-lg text-gray-600 dark:text-gray-400">جنيهًا مصريًا</span>
                  <span className="text-sm line-through text-gray-400">450 جنيهًا</span>
                </div>
                <p className="text-sm text-rose-600 dark:text-rose-400 font-medium">وفر 100 جنيهًا!</p>
              </div>
              
              <Button 
                onClick={handleOrderNow}
                variant="gradient"
                size="xl"
                leftIcon={<ShoppingCart className="h-6 w-6" />}
                className="text-lg font-bold bg-gradient-to-r from-rose-500 via-purple-500 to-gold-500 hover:from-rose-600 hover:via-purple-600 hover:to-gold-600 px-8 py-4 rounded-2xl shadow-xl"
              >
                اطلب الآن
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-4 pt-6 border-t border-rose-100">
              <div className="flex items-center gap-2 bg-rose-50 px-3 py-2 rounded-full">
                <div className="w-3 h-3 bg-rose-400 rounded-full"></div>
                <span className="text-sm text-gray-600">متوفر الآن</span>
              </div>
              <div className="flex items-center gap-2 bg-purple-50 px-3 py-2 rounded-full">
                <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                <span className="text-sm text-gray-600">توصيل مجاني</span>
              </div>
              <div className="flex items-center gap-2 bg-gold-50 px-3 py-2 rounded-full">
                <div className="w-3 h-3 bg-gold-400 rounded-full"></div>
                <span className="text-sm text-gray-600">ضمان الجودة</span>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className={`relative ${isVisible ? 'animate-slide-up' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
            <div className="relative">
              {/* Main product image */}
              <div className="relative z-10 bg-gradient-to-br from-white to-rose-50 rounded-3xl p-8 shadow-2xl border border-rose-100">
                <Image
                  src="https://cdn.builder.io/api/v1/image/assets%2F6e7056a185e6432d81959e812f360316%2F740b4d9065ef4908a7e2839918bda0f2?format=webp&width=800"
                  alt="سيروم فيتامين E من سندرين"
                  width={500}
                  height={500}
                  className="w-full h-auto object-cover rounded-2xl shadow-2xl hover:scale-[1.02] transition-transform duration-300"
                  priority
                />
              </div>

              {/* Rating badge */}
              <div className="absolute -bottom-4 -left-4 bg-gradient-to-r from-white to-purple-50 rounded-2xl p-4 shadow-xl border border-purple-100">
                <div className="flex items-center gap-2">
                  <div className="flex text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-gray-700">4.9</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">+1000 تقييم</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
