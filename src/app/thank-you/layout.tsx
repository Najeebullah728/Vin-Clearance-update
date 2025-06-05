import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Thank You - Payment Successful | VIN Clearance',
  description: 'Thank you for your purchase! Your vehicle history report is being processed and will be delivered shortly. Check your email for confirmation and report delivery details.',
  keywords: [
    'payment successful',
    'vehicle report confirmation',
    'VIN report processing',
    'order confirmation',
    'vehicle history delivery'
  ],
  openGraph: {
    title: 'Thank You - Payment Successful | VIN Clearance',
    description: 'Thank you for your purchase! Your vehicle history report is being processed and will be delivered shortly.',
    url: 'https://vinclearance.com/thank-you',
    type: 'website',
  },
  twitter: {
    title: 'Thank You - Payment Successful | VIN Clearance',
    description: 'Thank you for your purchase! Your vehicle history report is being processed and will be delivered shortly.',
  },
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: 'https://vinclearance.com/thank-you',
  },
};

export default function ThankYouLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
