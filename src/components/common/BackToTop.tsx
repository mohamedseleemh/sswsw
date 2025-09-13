"use client"

import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

const BackToTop = () => {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!show) return null

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-24 right-4 md:right-6 z-50 p-3 rounded-full bg-gradient-to-br from-rose-500 to-purple-600 text-white shadow-2xl hover:opacity-90 transition-opacity"
      aria-label="العودة للأعلى"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  )
}

export default BackToTop
