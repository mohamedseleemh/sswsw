"use client"

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    q: 'هل يناسب جميع أنواع البشرة؟',
    a: 'نعم، تركيبته الخفيفة تناسب الجافة والدهنية والمختلطة والحساسة.'
  },
  {
    q: 'كم مرة أستخدمه؟',
    a: 'مرتين يوميًا ص��احًا ومساءً بعد التنظيف وقبل المرطب.'
  },
  {
    q: 'هل يترك لمعانًا أو لزوجة؟',
    a: 'لا، يُمتص سريعًا ويمنح لمسة مخملية بدون لزوجة.'
  },
  {
    q: 'هل يمكن استخدامه تحت المكياج؟',
    a: 'بالتأكيد، يوفر قاعدة ناعمة ويعزز ثبات المكياج.'
  },
]

const FAQ = () => {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-custom max-w-4xl">
        <div className="text-center mb-10">
          <h2 className="text-4xl md:text-5xl font-bold font-display text-gray-900 dark:text-white">الأسئلة الشائعة</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mt-2">كل ما تحتاجين معرفته عن السيروم</p>
        </div>

        <div className="space-y-3">
          {faqs.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={i} className="reveal rounded-2xl border border-rose-100 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-right"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                >
                  <span className="font-semibold text-gray-900 dark:text-white">{item.q}</span>
                  <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div className={`px-5 transition-[grid-template-rows] duration-300 ${isOpen ? 'grid grid-rows-[1fr]' : 'grid grid-rows-[0fr]'} bg-rose-50/40 dark:bg-gray-900/40`}>
                  <div className="overflow-hidden">
                    <p className="py-3 text-gray-700 dark:text-gray-300">{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default FAQ
