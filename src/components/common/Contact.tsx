"use client"

import { useState } from 'react'
import { Phone, Mail, MapPin, Send, CheckCircle2 } from 'lucide-react'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { isValidEmail, isValidPhone } from '@/utils/helpers'
import { useNotifications } from '@/store/useStore'

const Contact = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ [k: string]: string }>({})
  const [loading, setLoading] = useState(false)
  const { addNotification } = useNotifications()

  const validate = () => {
    const errs: { [k: string]: string } = {}
    if (!name.trim()) errs.name = 'الاسم مطلوب'
    if (!email.trim() || !isValidEmail(email)) errs.email = 'بريد إلكتروني غير صالح'
    if (phone && !isValidPhone(phone)) errs.phone = 'رقم هاتف غير صالح'
    if (!message.trim()) errs.message = 'الرسالة مطلوبة'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      addNotification({
        type: 'success',
        title: 'تم الإرسال',
        message: 'شكرًا لتواصلك معنا! سنعود إليك قريبًا.',
        timestamp: new Date(),
      })
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="section-padding bg-white dark:bg-gray-900 scroll-mt-24">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white font-display mb-4">
            تواصل معنا
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">نسعد بخدمتكِ والإجابة على جميع استفساراتكِ</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Info */}
          <div className="card p-6 space-y-6 reveal">
            <div className="flex items-start space-x-3 rtl:space-x-reverse">
              <Phone className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">الهاتف</p>
                <p dir="ltr" className="font-semibold">+966 50 123 4567</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 rtl:space-x-reverse">
              <Mail className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">البريد الإلكتروني</p>
                <p className="font-semibold">info@sendreenbeauty.com</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 rtl:space-x-reverse">
              <MapPin className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">العنوان</p>
                <p className="font-semibold">الرياض، المملكة العربية السعودية</p>
              </div>
            </div>

            <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg flex items-start space-x-3 rtl:space-x-reverse">
              <CheckCircle2 className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-1" />
              <p className="text-sm text-gray-700 dark:text-gray-300">خدمة عملاء سريعة خلال 24 ساعة</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="card p-6 space-y-4 reveal">
            <Input label="الاسم" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder="اكتب اسمك" />
            <Input type="email" label="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="example@mail.com" />
            <Input type="tel" label="رقم الهاتف (اختياري)" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} placeholder="05xxxxxxxx" />
            <Textarea label="الرسالة" value={message} onChange={(e) => setMessage(e.target.value)} error={errors.message} placeholder="كيف نقدر نخدمك؟" rows={5} />
            <div className="text-right">
              <Button type="submit" variant="gradient" size="lg" rightIcon={<Send className="w-5 h-5" />} loading={loading}>
                إرسال الرسالة
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Contact
