import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import ConditionalLayout from "@/components/ConditionalLayout";
import ClientOnlyPWA from "@/components/ClientOnlyPWA";
import ClientProviders from "@/components/ClientProviders";
import HydrationSafeBody from "@/components/HydrationSafeBody";
import ChunkErrorBoundary from "@/components/ChunkErrorBoundary";
import ChunkLoadingHandler from "@/components/ChunkLoadingHandler";
import CacheManager from "@/components/CacheManager";
import TawkToChat from "@/components/TawkToChat";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://vinclearance.com'),
  title: {
    default: "VIN Clearance - Instant Vehicle History Reports | NMVTIS Certified",
    template: "%s | VIN Clearance"
  },
  description: "Get instant, comprehensive vehicle history reports starting at $39.80. NMVTIS certified data reveals accidents, title issues, previous owners, service records & more. Trusted by professionals nationwide - no subscriptions, no hidden fees.",
  keywords: [
    "vehicle history report",
    "VIN check",
    "VIN lookup",
    "car history report",
    "accident history check",
    "title history",
    "NMVTIS report",
    "carfax alternative",
    "autocheck alternative",
    "used car report",
    "vehicle verification",
    "car buying guide",
    "pre-owned vehicle check",
    "instant vehicle report",
    "professional vehicle history",
    "dealership vehicle reports",
    "automotive history data",
    "vehicle title check",
    "odometer verification",
    "auction history",
    "service records check",
    "lemon check",
    "flood damage check",
    "salvage title check"
  ],
  authors: [{ name: "Vin Clearance Team" }],
  creator: "Vin Clearance",
  publisher: "Vin Clearance",
  applicationName: "Vin Clearance",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
    other: {
      'msvalidate.01': 'your-bing-verification-code',
    },
  },
  alternates: {
    canonical: "https://vinclearance.com",
  },
  category: "automotive",
  classification: "Vehicle History Reports",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  // PWA Meta Tags
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VIN Clearance",
    startupImage: [
      {
        url: "/icons/icon-512x512.png",
        media: "(device-width: 768px) and (device-height: 1024px)",
      },
    ],
  },
  openGraph: {
    type: "website",
    siteName: "VIN Clearance",
    title: "VIN Clearance - Instant Vehicle History Reports | NMVTIS Certified",
    description: "Get instant, comprehensive vehicle history reports starting at $39.80. NMVTIS certified data reveals accidents, title issues, previous owners & more. Trusted by professionals - no subscriptions, no hidden fees.",
    url: "https://vinclearance.com",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "VIN Clearance - Professional Vehicle History Reports with NMVTIS Data",
      },
      {
        url: "/icons/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "VIN Clearance Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VIN Clearance - Instant Vehicle History Reports | NMVTIS Certified",
    description: "Get instant, comprehensive vehicle history reports starting at $39.80. NMVTIS certified data reveals accidents, title issues, previous owners & more. Trusted by professionals - no subscriptions, no hidden fees.",
    images: ["/og-image.jpg"],
    creator: "@vinclearance",
    site: "@vinclearance",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0066ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0066ff" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        {/* PWA Meta Tags */}
        <meta name="application-name" content="VIN Clearance" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="VIN Clearance" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/icons/browserconfig.xml" />
        <meta name="msapplication-TileColor" content="#0066ff" />
        <meta name="msapplication-tap-highlight" content="no" />

        {/* Apple Touch Icons */}
        <link rel="apple-touch-icon" href="/icons/icon-152x152.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192x192.png" />

        {/* Favicon */}
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />
        <link rel="shortcut icon" href="/favicon.ico" />

        {/* Splash Screens */}
        <link rel="apple-touch-startup-image" href="/icons/icon-512x512.png" />

        {/* Structured Data (JSON-LD) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "VIN Clearance",
              "description": "Professional vehicle history report provider offering instant, comprehensive automotive data verification through official NMVTIS sources. Trusted by dealerships, mechanics, and car buyers nationwide.",
              "url": "https://vinclearance.com",
              "logo": "https://vinclearance.com/icons/icon-512x512.png",
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+1-800-VIN-CHECK",
                "contactType": "customer service",
                "email": "support@vinclearance.com",
                "availableLanguage": "English"
              },
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "US"
              },
              "sameAs": [
                "https://twitter.com/vinclearance",
                "https://facebook.com/vinclearance"
              ],
              "service": {
                "@type": "Service",
                "name": "Vehicle History Reports",
                "description": "Instant, comprehensive vehicle history reports starting at $39.80. NMVTIS certified data including accident history, title information, ownership records, service records, auction photos, and market value analysis. No subscriptions, no hidden fees.",
                "provider": {
                  "@type": "Organization",
                  "name": "VIN Clearance"
                },
                "serviceType": "Automotive Information Service",
                "areaServed": [
                  {
                    "@type": "Country",
                    "name": "United States"
                  },
                  {
                    "@type": "Country",
                    "name": "Canada"
                  }
                ],
                "offers": {
                  "@type": "Offer",
                  "price": "39.80",
                  "priceCurrency": "USD",
                  "description": "Basic Vehicle History Report"
                }
              }
            })
          }}
        />



        {/* Service Worker is automatically registered by next-pwa */}

        {/* Development cache clearing utilities */}
        {process.env.NODE_ENV === 'development' && (
          <script src="/clear-cache.js" async />
        )}
      </head>
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning={true}>
        <ChunkErrorBoundary>
          <HydrationSafeBody>
            <ClientProviders>
              <ConditionalLayout>
                {children}
              </ConditionalLayout>
              <ClientOnlyPWA />
              <CacheManager />
              <TawkToChat />
            </ClientProviders>
          </HydrationSafeBody>
        </ChunkErrorBoundary>
      </body>
    </html>
  );
}
