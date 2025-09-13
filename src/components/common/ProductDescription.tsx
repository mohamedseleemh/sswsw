"use client"

/**
 * مكون وصف المنتج - يعرض تفاصيل شاملة عن المنتج مع معرض صور وتبويبات
 * 
 * الميزات:
 * - تبويبات متعددة (الوصف، المكونات، طريقة الاستخدام)
 * - معرض صور تفاعلي مع إمكانية التكبير
 * - إضافة المنتج إلى السلة مع إشعارات
 * - عرض المكونات والفوائد
 * - تصميم متجاوب ومتوافق مع الوضع الليلي
 * - رسوم متحركة وتأثيرات بصرية
 */

import { useState } from 'react'
import { ChefHat, Leaf, Clock, Award, CheckCircle, Heart, ShoppingCart, ZoomIn } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import Image from 'next/image'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/Dialog'
import { useCart, useNotifications } from '@/store/useStore'

const ProductDescription = () => {
  // حالات المكون
  const [activeTab, setActiveTab] = useState('description')  // التبويب النشط حالياً
  
  // خطافات إدارة الحالة
  const { addItem } = useCart()                              // إضافة عنصر للسلة
  const { addNotification } = useNotifications()             // إضافة إشعار

  // معالج إضافة المنتج إلى السلة
  const handleAddToCart = () => {
    // بيانات المنتج الافتراضية
    const product = {
      id: '1',
      name: 'سيروم فيتامين E من سندرين',
      price: 350,
      image: '/serum-product.svg',
      quantity: 1
    }
    
    addItem(product)                                        // إضافة المنتج للسلة
    // عرض إشعار نجاح العملية
    addNotification({
      type: 'success',
      title: 'نجح!',
      message: 'تم إضافة المنتج إلى السلة بنجاح!',
      timestamp: new Date()
    })
  }

  // قائمة مكونات المنتج مع الأيقونات والأوصاف
  const ingredients = [
    { name: 'فيتامين E', icon: '💊', description: 'فيتامين E طبيعي مضاد للأكسدة' },
    { name: 'زيوت طبيعية', icon: '🌿', description: 'مزيج زيوت طبيعية مغذية' },
    { name: 'مستخلصات نباتية', icon: '🌱', description: 'مستخلصات نباتية طبيعية' },
  ]

  // معرض صور المنتج مع النصوص البديلة
  const gallery = [
    {
      src: 'https://cdn.builder.io/api/v1/image/assets%2F6e7056a185e6432d81959e812f360316%2F740b4d9065ef4908a7e2839918bda0f2?format=webp&width=800',
      alt: 'سيروم فيتامين E - صورة أمامية'              // صورة المنتج الرئيسية
    },
    {
      src: 'https://cdn.builder.io/api/v1/image/assets%2F6e7056a185e6432d81959e812f360316%2F15e79de2cc174f0eb3281583813fe897?format=webp&width=800',
      alt: 'سيروم فيتامين E - مع العبوة'               // صورة المنتج مع التعبئة
    },
    {
      src: '/serum-product.svg',
      alt: 'سيروم فيتامين E - رسم توضيحي'             // رسم توضيحي للمنتج
    },
  ]

  const features = [
    { title: 'طبيعي 100%', icon: <Leaf className="w-6 h-6" />, color: 'text-green-600' },
    { title: 'مضاد للأكسدة', icon: <Heart className="w-6 h-6" />, color: 'text-red-600' },
    { title: 'سريع الامتصاص', icon: <Clock className="w-6 h-6" />, color: 'text-orange-600' },
    { title: 'جودة مضمونة', icon: <Award className="w-6 h-6" />, color: 'text-purple-600' },
  ]



  return (
    <section id="product" className="section-padding bg-white dark:bg-gray-900 scroll-mt-24">
      <div className="container-custom">
        {/* Section Header */}
        <div className="reveal text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white font-display mb-6">
            لماذا سيروم فيتامين E؟
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            تغذية عميقة ولمعان أنثوي طبيعي لبشرة ناعمة ومشرقة يومًا بعد يوم
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-12">
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <Button
              onClick={() => setActiveTab('description')}
              variant={activeTab === 'description' ? 'gradient' : 'secondary'}
              size="lg"
            >
              الوصف
            </Button>
            <Button
              onClick={() => setActiveTab('ingredients')}
              variant={activeTab === 'ingredients' ? 'gradient' : 'secondary'}
              size="lg"
            >
              المكونات
            </Button>

          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-6xl mx-auto">
          {/* Description Tab */}
          {activeTab === 'description' && (
            <div className="animate-fade-in">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white font-display">
                    سيروم فيتامين E من سندرين
                  </h3>
                  <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                    تركيبة خفيفة غنية بمضادات الأكسدة ترطّب وتحمي وتمنح بشرتك وهجًا أنثويًا جذّابًا.
                  </p>
                  
                  {/* Features Grid */}
                  <div className="grid grid-cols-2 gap-4 mt-8">
                    {features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3 rtl:space-x-reverse p-4 bg-rose-50/70 dark:bg-gray-800 rounded-lg border border-rose-100">
                        <div className={feature.color}>
                          {feature.icon}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {feature.title}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6">
                    <Button onClick={handleAddToCart} variant="gradient" size="lg">
                      أضيفي للسلة الآن
                    </Button>
                  </div>
                </div>
                

              </div>
            </div>
          )}

          {/* Ingredients Tab */}
          {activeTab === 'ingredients' && (
            <div className="reveal">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white font-display mb-4">
                  مكونات طبيعية 100%
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  اخترنا أجود الزيوت والمستخلصات للعناية ببشرتك بلطف وفاعلية
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-6">
                {gallery.map((img, i) => (
                  <div key={i} className="group relative overflow-hidden rounded-2xl border border-rose-100 dark:border-gray-700 shadow-md hover:shadow-xl transition-all duration-300">
                    <Dialog>
                      <DialogTrigger asChild>
                        <button className="block w-full">
                          <Image
                            src={img.src}
                            alt={img.alt}
                            width={500}
                            height={500}
                            className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          <div className="absolute bottom-3 right-3 bg-white/90 text-gray-800 rounded-full p-2 shadow flex items-center gap-1">
                            <ZoomIn className="w-4 h-4" />
                            <span className="text-xs font-medium">تكبير</span>
                          </div>
                        </button>
                      </DialogTrigger>
                      <DialogContent className="p-0 max-w-3xl bg-transparent border-0 shadow-none">
                        <Image src={img.src} alt={img.alt} width={1200} height={1200} className="w-full h-auto rounded-2xl" />
                      </DialogContent>
                    </Dialog>
                  </div>
                ))}
              </div>
            </div>
          )}


        </div>
      </div>
    </section>
  )
}

export default ProductDescription
