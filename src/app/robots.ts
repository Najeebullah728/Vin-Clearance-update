import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://vinclearance.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/pricing',
          '/get-report',
          '/about',
          '/contact',
          '/support',
          '/terms',
          '/privacy',
          '/shipping',
          '/refund',
        ],
        disallow: [
          '/admin/',
          '/api/',
          '/payment/',
          '/report/',
          '/_next/',
          '/private/',
          '*.json',
          '*.xml',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: [
          '/',
          '/pricing',
          '/get-report',
          '/about',
          '/contact',
          '/support',
          '/terms',
          '/privacy',
          '/shipping',
          '/refund',
        ],
        disallow: [
          '/admin/',
          '/api/',
          '/payment/',
          '/report/',
          '/_next/',
          '/private/',
        ],
      },
      {
        userAgent: 'Bingbot',
        allow: [
          '/',
          '/pricing',
          '/get-report',
          '/about',
          '/contact',
          '/support',
          '/terms',
          '/privacy',
          '/shipping',
          '/refund',
        ],
        disallow: [
          '/admin/',
          '/api/',
          '/payment/',
          '/report/',
          '/_next/',
          '/private/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
