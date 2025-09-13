'use client'

import { useRouter } from 'next/navigation'
import { ShoppingCart, Star, Shield, Clock } from 'lucide-react'

const CallToAction = () => {
  const router = useRouter()

  const handleOrderNow = () => {
    router.push('/checkout')
  }

  const benefits = [
    {
      icon: <Star className="w-8 h-8 text-yellow-400" />,
      title: "جودة مضمونة",
      description: "منتج أصلي 100%"
    },
    {
      icon: <Shield className="w-8 h-8 text-green-400" />,
      title: "دفع آمن",
      description: "حماية كاملة للبيانات"
    },
    {
      icon: <Clock className="w-8 h-8 text-blue-400" />,
      title: "توصيل سريع",
      description: "خلال 24-48 ساعة"
    }
  ]

  return (
    <section className="py-20 bg-gradient-to-br from-rose-600 to-pink-700 text-white relative overflow-hidden">
      <div className="container mx-auto px-4 text-center relative z-10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold font-display mb-6">
            عناية أنثوية فاخرة
          </h2>

          <p className="text-xl md:text-2xl mb-8 opacity-90">
            احصلي على سيروم فيتامين E من سندرين بسعر خاص
          </p>

          {/* Price Comparison */}
          <div className="bg-white/15 backdrop-blur-sm rounded-xl p-6 mb-8 max-w-md mx-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg opacity-75">السعر الأصلي:</span>
              <span className="text-xl line-through opacity-75">450 جنيهًا</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">السعر الآن:</span>
              <span className="text-3xl font-bold">350 جنيهًا مصريًا</span>
            </div>
            <div className="mt-4 p-3 bg-rose-500/20 rounded-lg">
              <p className="text-rose-100 font-semibold">وفر 100 جنيه</p>
            </div>
          </div>

          {/* CTA Button */}
          <button 
            onClick={handleOrderNow}
            className="bg-white text-rose-700 hover:bg-rose-50 font-bold text-xl px-12 py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl mb-8 inline-flex items-center space-x-3 rtl:space-x-reverse"
          >
            <ShoppingCart className="w-6 h-6" />
            <span>اطلبي الآن</span>
          </button>

          {/* Benefits */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  {benefit.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{benefit.title}</h3>
                <p className="opacity-90">{benefit.description}</p>
              </div>
            ))}
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 pt-8 border-t border-white/20">
            <div className="flex items-center justify-center space-x-8 rtl:space-x-reverse text-sm opacity-90">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>تقييم 4.9/5</span>
              </div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Shield className="w-4 h-4" />
                <span>دفع آمن</span>
              </div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Clock className="w-4 h-4" />
                <span>توصيل سريع</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CallToAction
