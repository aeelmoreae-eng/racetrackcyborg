import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

// Private operator site — keep it out of search engines.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } }
}
