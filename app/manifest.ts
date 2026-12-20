import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RaceTrackCyborg - RC Race Controller',
    short_name: 'RaceTrackCyborg',
    description: 'Remote control RC race track operator and driver console',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d1117',
    theme_color: '#00ff88',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
