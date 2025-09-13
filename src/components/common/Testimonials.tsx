"use client"

import { useState, useEffect } from 'react'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'

const Testimonials = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  const testimonials = [
    {
      id: 1,
      name: 'سارة أحمد',
      location: 'القاهرة',
      rating: 5,
      comment: 'كيكة رائعة بكل معنى الكلمة! الطعم مذهل والجودة عالية جداً. أطفالي أحبوها كثيراً وطلبوا المزيد. بالتأكيد سأطلبها مرة أخرى.',
      avatar: '👩🏻',
      date: 'منذ أسبوع',
      verified: true
    },
    {
      id: 2,
      name: 'محمد الخالد',
      location: 'الإسكندرية',
      rating: 5,
      comment: 'طلبت الكيكة لعيد ميلاد زوجتي وكانت مفاجأة رائعة! التصميم جميل والطعم لا يوصف. خدمة العملاء ممتازة والتوصيل سريع.',
      avatar: '👨🏻',
      date: 'منذ 3 أيام',
      verified: true
    },
    {
      id: 3,
      name: 'فاطمة العلي',
      location: 'الجيزة',
      rating: 5,
      comment: 'أفضل كيكة جربتها في حياتي! المكونات طبيعية والطعم أصيل. تستحق كل ريال دفعته فيها. شكراً لفريق سندرين على هذا الإبداع.',
      avatar: '👩🏽',
      date: 'منذ يومين',
      verified: true
    },
    {
      id: 4,
      name: 'عبدالله السعد',
      location: 'المدينة المنورة',
      rating: 5,
      comment: 'كيكة مميزة حقاً! طلبتها لمناسبة خاصة وكانت محط إعجاب جميع الضيوف. النكهة متوازنة والقوام مثالي. أنصح بها بشدة.',
      avatar: '👨🏽',
      date: 'منذ 5 أيام',
      verified: true
    },
    {
      id: 5,
      name: 'نورا المطيري',
      location: 'مكة المكرمة',
      rating: 5,
      comment: 'تجربة رائعة من البداية للنهاية! الكيكة طازجة ولذيذة، والتعبئة أنيقة. سأكون عميلة دائمة بإذن الله. شكراً لكم على هذا المنتج المميز.',
      avatar: '👩🏻‍🦱',
      date: 'منذ أسبوعين',
      verified: true
    }
  ]

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  useEffect(() => {
    if (isAutoPlaying) {
      const interval = setInterval(nextTestimonial, 5000)
      return () => clearInterval(interval)
    }
  }, [isAutoPlaying])

  const handleMouseEnter = () => setIsAutoPlaying(false)
  const handleMouseLeave = () => setIsAutoPlaying(true)

  return (
    <section id="reviews" className="section-padding bg-gray-50 dark:bg-gray-800 scroll-mt-24">
      <div className="container-custom">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white font-display mb-6">
            آراء عملائنا
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            اكتشف آراء عملائنا
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
              500+
            </div>
            <p className="text-gray-600 dark:text-gray-300">عميل سعيد</p>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
              4.9
            </div>
            <p className="text-gray-600 dark:text-gray-300">تقييم العملاء</p>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
              98%
            </div>
            <p className="text-gray-600 dark:text-gray-300">نسبة الرضا</p>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
              1000+
            </div>
            <p className="text-gray-600 dark:text-gray-300">كيكة مباعة</p>
          </div>
        </div>

        {/* Main Testimonial */}
        <div 
          className="relative max-w-4xl mx-auto"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="card p-8 md:p-12 text-center relative overflow-hidden">
            {/* Background Quote */}
            <Quote className="absolute top-4 right-4 w-16 h-16 text-primary-100 dark:text-primary-900 opacity-50" />
            
            {/* Avatar */}
            <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">
              {testimonials[currentTestimonial].avatar}
            </div>
            
            {/* Rating */}
            <div className="flex justify-center items-center space-x-1 rtl:space-x-reverse mb-6">
              {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            
            {/* Comment */}
            <blockquote className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 leading-relaxed mb-8 font-medium">
              "{testimonials[currentTestimonial].comment}"
            </blockquote>
            
            {/* Author Info */}
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                  {testimonials[currentTestimonial].name}
                </h4>
                {testimonials[currentTestimonial].verified && (
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {testimonials[currentTestimonial].location} • {testimonials[currentTestimonial].date}
              </p>
            </div>
          </div>
          
          {/* Navigation Buttons */}
          <button
            onClick={prevTestimonial}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white dark:bg-gray-700 rounded-full shadow-lg flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            aria-label="التقييم السابق"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button
            onClick={nextTestimonial}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white dark:bg-gray-700 rounded-full shadow-lg flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            aria-label="التقييم التالي"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
        
        {/* Dots Indicator */}
        <div className="flex justify-center space-x-2 rtl:space-x-reverse mt-8">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentTestimonial(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentTestimonial
                  ? 'bg-primary-600 dark:bg-primary-400 w-8'
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              }`}
              aria-label={`التقييم ${index + 1}`}
            />
          ))}
        </div>
        
        {/* Additional Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {testimonials.slice(0, 3).map((testimonial, index) => (
            <div key={testimonial.id} className="card p-6 hover:scale-105 transition-transform">
              <div className="flex items-center space-x-3 rtl:space-x-reverse mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-full flex items-center justify-center text-lg">
                  {testimonial.avatar}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {testimonial.location}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-1 rtl:space-x-reverse mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                {testimonial.comment.length > 120 
                  ? `${testimonial.comment.substring(0, 120)}...` 
                  : testimonial.comment
                }
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
