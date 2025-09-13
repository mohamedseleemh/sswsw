"use client"

import { cn } from '@/utils/helpers'
import { useReveal } from '@/hooks/useReveal'

interface RevealProps {
  className?: string
  children: React.ReactNode
}

const Reveal: React.FC<RevealProps> = ({ className, children }) => {
  const { ref, visible } = useReveal()
  return (
    <div ref={ref} className={cn('reveal', visible && 'reveal-visible', className)}>
      {children}
    </div>
  )
}

export default Reveal
