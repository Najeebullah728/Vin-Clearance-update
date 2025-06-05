import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://vinclearance.com';

  // Static routes
  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/get-report`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/support`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    },
    {
      url: `${baseUrl}/shipping`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    },
    {
      url: `${baseUrl}/refund`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    },
  ];

  // You could add dynamic routes here if needed
  // For example, if you have blog posts or individual report pages
  // const dynamicRoutes = await getDynamicRoutes();

  return staticRoutes;
}

// Example function for dynamic routes (if needed in the future)
// async function getDynamicRoutes() {
//   try {
//     // Fetch dynamic content from database
//     const reports = await prisma.vehicleReport.findMany({
//       where: { isPublic: true },
//       select: { id: true, updatedAt: true },
//     });
//
//     return reports.map(report => ({
//       url: `${baseUrl}/report/${report.id}`,
//       lastModified: report.updatedAt,
//       changeFrequency: 'monthly' as const,
//       priority: 0.5,
//     }));
//   } catch (error) {
//     console.error('Error generating dynamic sitemap routes:', error);
//     return [];
//   }
// }
