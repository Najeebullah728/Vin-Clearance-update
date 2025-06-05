import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Contact VIN Clearance - Customer Support & Help',
  description: 'Get in touch with VIN Clearance customer support. We\'re here to help with your vehicle history report questions, technical support, and any concerns. Professional customer service available.',
  keywords: [
    'contact VIN Clearance',
    'customer support',
    'vehicle report help',
    'technical support',
    'customer service',
    'VIN report assistance',
    'help center'
  ],
  openGraph: {
    title: 'Contact VIN Clearance - Customer Support & Help',
    description: 'Get in touch with VIN Clearance customer support. We\'re here to help with your vehicle history report questions, technical support, and any concerns.',
    url: 'https://vinclearance.com/contact',
    type: 'website',
  },
  twitter: {
    title: 'Contact VIN Clearance - Customer Support & Help',
    description: 'Get in touch with VIN Clearance customer support. We\'re here to help with your vehicle history report questions, technical support, and any concerns.',
  },
  alternates: {
    canonical: 'https://vinclearance.com/contact',
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
