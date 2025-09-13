"use client"

/**
 * مكون تذييل الصفحة - يحتوي على معلومات الشركة وروابط التواصل الاجتماعي
 * 
 * الميزات:
 * - معلومات الاتصال والعنوان
 * - روابط التواصل الاجتماعي مع تأثيرات بصرية
 * - نموذج الاشتراك في النشرة الإخبارية
 * - روابط سريعة للتنقل
 * - ميزات الخدمة (الشحن، الأمان، إلخ)
 * - تصميم متجاوب ومتوافق مع الوضع الليلي
 */

import { useState, memo, useCallback, useMemo } from 'react'
import { Heart, Phone, Mail, MapPin, Instagram, Twitter, Facebook, Youtube, Send, Clock, Shield, Truck } from 'lucide-react'

const Footer = memo(() => {
  // حالات نموذج الاشتراك في النشرة الإخبارية
  const [email, setEmail] = useState('')                    // البريد الإلكتروني المدخل
  const [isSubscribed, setIsSubscribed] = useState(false)   // حالة نجاح الاشتراك

  // معالج إرسال نموذج الاشتراك
  const handleSubscribe = useCallback((e: React.FormEvent) => {
    e.preventDefault()                                      // منع إعادة تحميل الصفحة
    if (email) {
      setIsSubscribed(true)                                 // عرض رسالة النجاح
      setEmail('')                                          // مسح الحقل
      setTimeout(() => setIsSubscribed(false), 3000)        // إخفاء الرسالة بعد 3 ثوان
    }
  }, [email])

  // روابط وسائل التواصل الاجتماعي مع الألوان المخصصة - memoized للأداء
  const socialLinks = useMemo(() => [
    {
      icon: <Instagram className="w-5 h-5" />,
      href: "#",
      label: "Instagram",
      color: "hover:text-pink-400"                          // لون وردي للإنستغرام
    },
    {
      icon: <Facebook className="w-5 h-5" />,
      href: "#",
      label: "Facebook",
      color: "hover:text-blue-400"                          // لون أزرق للفيسبوك
    },
    {
      icon: <Twitter className="w-5 h-5" />,
      href: "#",
      label: "Twitter",
      color: "hover:text-sky-400"                           // لون سماوي لتويتر
    },
    {
      icon: <Youtube className="w-5 h-5" />,
      href: "#",
      label: "YouTube",
      color: "hover:text-red-400"                           // لون أحمر لليوتيوب
    }
  ], [])

  // الروابط السريعة للتنقل في الصفحة - memoized للأداء
  const quickLinks = useMemo(() => [
    { name: 'الرئيسية', href: '#home' },                   // رابط للقسم الرئيسي
    { name: 'المنتج', href: '#product' },                  // رابط لقسم المنتج
    { name: 'التقييمات', href: '#reviews' },               // رابط لقسم التقييمات
    { name: 'التواصل', href: '#contact' }                  // رابط لقسم التواصل
  ], [])

  const policies = useMemo(() => [
    { name: 'سياسة الخصوصية', href: '#' },
    { name: 'شروط الاستخدام', href: '#' },
    { name: 'سياسة الإرجاع', href: '#' },
    { name: 'طرق الدفع', href: '#' }
  ], [])

  const features = useMemo(() => [
    {
      icon: <Truck className="w-5 h-5" />,
      text: 'توصيل مجاني'
    },
    {
      icon: <Shield className="w-5 h-5" />,
      text: 'ضمان الجودة'
    },
    {
      icon: <Clock className="w-5 h-5" />,
      text: 'خدمة 24/7'
    }
  ], [])

  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-white">
      {/* Main Footer Content */}
      <div className="container-custom py-16">
        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="mb-6">
              <h3 className="text-2xl font-bold font-display text-primary-400 mb-2">
                Sendreen Beauty
              </h3>
              <p className="text-gray-400 leading-relaxed">
                نقدم لك منتجات عناية بالبشرة فاخرة، مصنوعة بحب وبمكونات طبيعية 100% لتجربة جمال راقية لا تُنسى.
              </p>
            </div>
            
            {/* Features */}
            <div className="space-y-3 mb-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3 rtl:space-x-reverse text-sm text-gray-400">
                  <div className="text-primary-400">
                    {feature.icon}
                  </div>
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>

            {/* Social Links */}
            <div className="flex space-x-4 rtl:space-x-reverse">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className={`w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-all duration-300 ${social.color} transform hover:scale-110`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">روابط سريعة</h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-primary-400 transition-colors duration-300 flex items-center group"
                  >
                    <span className="w-2 h-2 bg-primary-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 ml-2 rtl:ml-0 rtl:mr-2"></span>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">السياسات</h4>
            <ul className="space-y-3">
              {policies.map((policy, index) => (
                <li key={index}>
                  <a
                    href={policy.href}
                    className="text-gray-400 hover:text-primary-400 transition-colors duration-300 flex items-center group"
                  >
                    <span className="w-2 h-2 bg-primary-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 ml-2 rtl:ml-0 rtl:mr-2"></span>
                    {policy.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">تواصل معنا</h4>
            
            {/* Contact Info */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3 rtl:space-x-reverse text-gray-400">
                <Phone className="w-5 h-5 text-primary-400" />
                <span dir="ltr">+966 50 123 4567</span>
              </div>
              <div className="flex items-center space-x-3 rtl:space-x-reverse text-gray-400">
                <Mail className="w-5 h-5 text-primary-400" />
                <span>info@sendreenbeauty.com</span>
              </div>
              <div className="flex items-start space-x-3 rtl:space-x-reverse text-gray-400">
                <MapPin className="w-5 h-5 text-primary-400 mt-1" />
                <span>القاهرة، جمهورية مصر العربية</span>
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <h5 className="font-semibold mb-3 text-white">اشترك في النشرة الإخبارية</h5>
              <form onSubmit={handleSubscribe} className="space-y-3">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="أدخل بريدك الإلكتروني"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-primary-400 text-white placeholder-gray-500 pr-12 rtl:pr-4 rtl:pl-12"
                    required
                  />
                  <button
                    type="submit"
                    className="absolute left-2 rtl:left-auto rtl:right-2 top-1/2 transform -translate-y-1/2 text-primary-400 hover:text-primary-300 transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                {isSubscribed && (
                  <p className="text-green-400 text-sm animate-fade-in">
                    ✓ تم الاشتراك بنجاح!
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="container-custom py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-400 text-sm text-center md:text-right">
              <p className="flex items-center justify-center md:justify-start space-x-1 rtl:space-x-reverse">
                <span>© 2024 Sendreen Beauty. جميع الحقوق محفوظة</span>
                <Heart className="w-4 h-4 text-red-500 animate-pulse" />
              </p>
            </div>
            
            <div className="text-gray-400 text-sm">
              <p>صُنع بـ <Heart className="w-4 h-4 text-red-500 inline animate-pulse" /> في جمهورية مصر العربية</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
})

Footer.displayName = 'Footer'

export default Footer
