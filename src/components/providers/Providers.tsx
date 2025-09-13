'use client'

/**
 * Main Providers Component
 * 
 * Combines all application providers:
 * - Theme Provider
 * - Error Provider
 * - Future providers (Auth, etc.)
 */

import React, { ReactNode } from 'react'
import { ThemeProvider } from 'next-themes'
import ErrorProvider from './ErrorProvider'

interface ProvidersProps {
  children: ReactNode
}

const Providers = ({ children }: ProvidersProps) => {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={true}
      disableTransitionOnChange={false}
    >
      <ErrorProvider>
        {children}
      </ErrorProvider>
    </ThemeProvider>
  )
}

export default Providers