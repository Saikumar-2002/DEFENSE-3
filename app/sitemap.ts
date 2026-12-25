import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const routes = [
    '',
    '/about',
    '/army',
    '/navy',
    '/air-force',
    '/gallery',
    '/announcements',
    '/contact',
    '/search',
    '/login',
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/army' || route === '/navy' || route === '/air-force' ? 0.9 : 0.7,
  }));
}
