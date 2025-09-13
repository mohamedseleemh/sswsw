"use client"

import { Sparkles, Droplets, Timer, Smile } from 'lucide-react'

const steps = [
  { icon: <Droplets className="w-6 h-6" />, title: 'نظّفي بشرتك', text: 'ابدئي على بشرة نظيفة وجافة.' },
  { icon: <Sparkles className="w-6 h-6" />, title: 'ضعي 3-2 قطرات', text: 'على الوجه والرقبة بحركات لطيفة.' },
  { icon: <Timer className="w-6 h-6" />, title: 'اتركيه ليمتص', text: 'يُمتص سريعًا دون لزوجة.' },
  { icon: <Smile className="w-6 h-6" />, title: 'استمتعي بالوهج', text: 'استخدميه صباحًا ومساءً لنتيجة مثالية.' },
]

const HowToUse = () => {
  return (
    <section className="section-padding bg-rose-50/60 dark:bg-gray-900">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold font-display text-gray-900 dark:text-white">طريقة الاستخدام</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mt-3">خطوات بسيطة لروتين جميل وأنيق</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div key={i} className="reveal group relative p-6 rounded-2xl border border-rose-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 text-white flex items-center justify-center mb-4">
                {s.icon}
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{s.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{s.text}</p>
              <div className="absolute -z-10 inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-br from-rose-500 to-purple-600 rounded-2xl transition-opacity"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowToUse
