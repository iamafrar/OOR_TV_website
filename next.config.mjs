/**
 * Remote image hosts next/image may optimise. Uploaded images are served from /media/... on this
 * site (local disk) or from S3_PUBLIC_URL (object storage / CDN).
 * NOTE: next.config is evaluated at BUILD time, so set S3_PUBLIC_URL before `npm run build`.
 */
const remotePatterns = [
  { protocol: 'https', hostname: 'i.ytimg.com' },
  { protocol: 'https', hostname: 'img.youtube.com' },
]

if (process.env.S3_PUBLIC_URL) {
  try {
    const url = new URL(process.env.S3_PUBLIC_URL)
    remotePatterns.push({
      protocol: /** @type {'http' | 'https'} */ (url.protocol.replace(':', '')),
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
    })
  } catch {
    // ignore invalid URL
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // hide the Next.js "N" badge in the bottom-left corner during `npm run dev`
  // (real errors still open the error overlay)
  devIndicators: false,
  compress: true,
  images: {
    remotePatterns,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536],
    minimumCacheTTL: 60 * 60 * 24,
  },
  experimental: {
    // article HTML can be large; image uploads go through /api/admin/upload instead
    serverActions: { bodySizeLimit: '5mb' },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}

export default nextConfig
