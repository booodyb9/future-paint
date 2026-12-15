import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
