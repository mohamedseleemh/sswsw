import { Suspense } from 'react'

// Layout Components
import Header from '@/components/layout/Header'

// Common Components
import Hero from '@/components/common/Hero'
import ProductDescription from '@/components/common/ProductDescription'
import CallToAction from '@/components/common/CallToAction'
import HowToUse from '@/components/common/HowToUse'
import FAQ from '@/components/common/FAQ'
import SeoProductJsonLd from '@/components/common/SeoProductJsonLd'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import NetworkErrorHandler from '@/components/common/NetworkErrorHandler'
import Loading, { LoadingBrand } from '@/components/common/Loading'
import ToastContainer from '@/components/common/Toast'
import FloatingButtons from '@/components/common/FloatingButtons'

export default function Home() {
  return (
    <ErrorBoundary>
      <NetworkErrorHandler>
      <main className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <ErrorBoundary>
          <Header />
        </ErrorBoundary>
        
        <Suspense fallback={
          <div className="min-h-screen flex items-center justify-center">
            <LoadingBrand size="lg" text="جاري تحميل الصفحة..." />
          </div>
        }>
          <ErrorBoundary>
            <SeoProductJsonLd />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <Hero />
          </ErrorBoundary>
          

          <ErrorBoundary>
            <CallToAction />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <HowToUse />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <ProductDescription />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <FAQ />
          </ErrorBoundary>
          

          

        </Suspense>
        

      </main>
      
      {/* Toast Notifications */}
      <ToastContainer />
      
      {/* Floating Action Buttons */}
      <FloatingButtons />
      </NetworkErrorHandler>
    </ErrorBoundary>
  )
}
