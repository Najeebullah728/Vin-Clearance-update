import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'About VIN Clearance - Professional Vehicle History Reports',
  description: 'Learn about VIN Clearance, your trusted source for comprehensive vehicle history reports. We provide NMVTIS certified data to help car buyers, sellers, and automotive professionals make informed decisions.',
  keywords: [
    'about VIN Clearance',
    'vehicle history company',
    'NMVTIS provider',
    'automotive data company',
    'vehicle report provider',
    'car history service',
    'trusted vehicle reports'
  ],
  openGraph: {
    title: 'About VIN Clearance - Professional Vehicle History Reports',
    description: 'Learn about VIN Clearance, your trusted source for comprehensive vehicle history reports. We provide NMVTIS certified data to help car buyers, sellers, and automotive professionals make informed decisions.',
    url: 'https://vinclearance.com/about',
    type: 'website',
  },
  twitter: {
    title: 'About VIN Clearance - Professional Vehicle History Reports',
    description: 'Learn about VIN Clearance, your trusted source for comprehensive vehicle history reports. We provide NMVTIS certified data to help car buyers, sellers, and automotive professionals make informed decisions.',
  },
  alternates: {
    canonical: 'https://vinclearance.com/about',
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
