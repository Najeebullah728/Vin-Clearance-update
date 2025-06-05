import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Vehicle History Report Pricing - VIN Clearance',
  description: 'Transparent pricing for comprehensive vehicle history reports. Basic reports start at $39.80, Premium reports at $49.30. NMVTIS certified data, no subscriptions, no hidden fees. Compare our plans and features.',
  keywords: [
    'vehicle history report pricing',
    'VIN check cost',
    'car history report price',
    'vehicle report plans',
    'NMVTIS report pricing',
    'transparent vehicle history pricing',
    'no subscription vehicle reports',
    'affordable car history'
  ],
  openGraph: {
    title: 'Vehicle History Report Pricing - VIN Clearance',
    description: 'Transparent pricing for comprehensive vehicle history reports. Basic reports start at $39.80, Premium reports at $49.30. NMVTIS certified data, no subscriptions, no hidden fees.',
    url: 'https://vinclearance.com/pricing',
    type: 'website',
  },
  twitter: {
    title: 'Vehicle History Report Pricing - VIN Clearance',
    description: 'Transparent pricing for comprehensive vehicle history reports. Basic reports start at $39.80, Premium reports at $49.30. NMVTIS certified data, no subscriptions, no hidden fees.',
  },
  alternates: {
    canonical: 'https://vinclearance.com/pricing',
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
