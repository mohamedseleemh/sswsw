"use client"

import Script from 'next/script'

const SeoProductJsonLd = () => {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "سيروم فيتامين E من سندرين",
    image: [
      "https://cdn.builder.io/api/v1/image/assets%2F6e7056a185e6432d81959e812f360316%2F740b4d9065ef4908a7e2839918bda0f2?format=webp&width=800",
      "https://cdn.builder.io/api/v1/image/assets%2F6e7056a185e6432d81959e812f360316%2F15e79de2cc174f0eb3281583813fe897?format=webp&width=800"
    ],
    description: "سيروم خفيف غني بفيتامين E يعزز الترطيب ويحمي من العوامل المؤكسدة لبشرة أكثر إشراقاً.",
    brand: { "@type": "Brand", name: "Sendreen Beauty" },
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: "350",
      availability: "https://schema.org/InStock",
      url: "https://sendreen-beauty.com/",
      priceValidUntil: "2099-12-31"
    }
  }

  return (
    <Script
      id="product-json-ld"
      type="application/ld+json"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export default SeoProductJsonLd
