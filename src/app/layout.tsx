import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import Providers from '@/components/providers/Providers'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Sendreen Beauty - سيروم فيتامين E الفاخر',
  description: 'اكتشفي سيروم فيتامين E من Sendreen Beauty بتركيبة طبيعية فاخرة تمنح بشرتك الترطيب والحماية واللمعان.',
  keywords: 'سيروم, فيتامين E, عناية بالبشرة, Sendreen Beauty, ترطيب, مضاد أكسدة, جمال',
  authors: [{ name: 'Sendreen Beauty' }],
  creator: 'Sendreen Beauty',
  publisher: 'Sendreen Beauty',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://sendreen-beauty.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Sendreen Beauty - سيروم فيتامين E الفاخر',
    description: 'اكتشفي سيروم فيتامين E بتركيبة طبيعية تمنح بشرتك وهجًا صحيًا.',
    url: 'https://sendreen-beauty.com',
    siteName: 'Sendreen Beauty',
    images: [
      {
        url: '/serum-product.svg',
        width: 1200,
        height: 630,
        alt: 'منتج Sendreen Beauty',
      },
    ],
    locale: 'ar_SA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sendreen Beauty - سيروم فيتامين E الفاخر',
    description: 'اكتشفي عناية أنثوية متكاملة مع سيروم فيتامين E.',
    images: ['/serum-product.svg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className={`${inter.className} antialiased scroll-smooth`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
