"use client"

import { useEffect, useRef, useState } from 'react'

export const useReveal = (options?: IntersectionObserverInit) => {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1, ...options })

    observer.observe(el)
    return () => observer.disconnect()
  }, [options])

  return { ref, visible }
}
