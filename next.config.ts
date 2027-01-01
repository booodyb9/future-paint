import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cap generated image widths at the largest real display size (hero
  // 1400px) instead of the 3840 default; AVIF first, WebP fallback.
  images: {formats: ['image/avif','image/webp'], deviceSizes: [360,480,640,750,828,1080,1200,1400], imageSizes: [16,32,48,64,96,128,256,384]},
  async headers() {
    return [{
      source: '/admin/:path*',
      headers: [{key: 'Cache-Control', value: 'private, no-cache, no-store, max-age=0, must-revalidate'}],
    }, {
      source: '/auth/:path*',
      headers: [{key: 'Cache-Control', value: 'private, no-store'}],
    }, {
      source: '/:path*',
      headers: [
        {key: 'X-Content-Type-Options', value: 'nosniff'},
        {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
        {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
        {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
      ],
    }];
  },
};

export default nextConfig;
