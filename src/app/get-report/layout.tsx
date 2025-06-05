import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Get Vehicle History Report - VIN Clearance',
  description: 'Order your comprehensive vehicle history report. Enter your VIN and get instant access to accident history, title information, previous owners, service records, and more. Starting at $39.80 with no hidden fees.',
  keywords: [
    'order vehicle report',
    'VIN report checkout', 
    'buy car history',
    'vehicle history purchase',
    'instant VIN check',
    'secure vehicle report',
    'NMVTIS report order',
    'professional vehicle history'
  ],
  openGraph: {
    title: 'Get Vehicle History Report - VIN Clearance',
    description: 'Order your comprehensive vehicle history report. Enter your VIN and get instant access to accident history, title information, previous owners, service records, and more. Starting at $39.80 with no hidden fees.',
    url: 'https://vinclearance.com/get-report',
    type: 'website',
  },
  twitter: {
    title: 'Get Vehicle History Report - VIN Clearance',
    description: 'Order your comprehensive vehicle history report. Enter your VIN and get instant access to accident history, title information, previous owners, service records, and more. Starting at $39.80 with no hidden fees.',
  },
  alternates: {
    canonical: 'https://vinclearance.com/get-report',
  },
};

export default function GetReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
