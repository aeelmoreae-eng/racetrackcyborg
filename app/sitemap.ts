import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

// Private operator site — nothing public to list.
export default function sitemap(): MetadataRoute.Sitemap {
  return []
}
