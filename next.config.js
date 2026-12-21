const { withContentlayer } = require('next-contentlayer2')

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

// You might need to insert additional domains in script-src if you are using external services
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' giscus.app analytics.umami.is cdn.mxpnl.com *.posthog.com app.cal.com cdn.jsdelivr.net www.unpkg.com platform.twitter.com;
  style-src 'self' 'unsafe-inline' *.posthog.com app.cal.com;
  img-src * blob: data: *.posthog.com;
  media-src *.s3.amazonaws.com *.posthog.com;
  connect-src * *.posthog.com;
  font-src 'self' *.posthog.com;
  frame-src giscus.app *.posthog.com github.com n8n-preview-service.internal.n8n.cloud app.cal.com www.youtube-nocookie.com platform.twitter.com;
`

// Tags converted from English to Hebrew (PRs #248, #258). The old English URLs
// otherwise render an empty list with HTTP 200 (soft-404), which Google flags as
// "Duplicate without user-selected canonical". Redirect them to the live Hebrew
// tag pages to preserve link equity. Keys must match src/app/tag-data.json.
// Posts that moved to a new path; old links keep working
const movedPostRedirects = {
  '/blog/getting-started': '/blog/money/introduction',
}

const convertedTagRedirects = {
  idea: 'רעיון',
  money: 'כסף',
  code: 'קוד',
  hardware: 'חומרה',
  recommendation: 'המלצה',
  free: 'חינם',
  testing: 'בדיקות',
  bot: 'בוט',
  automation: 'אוטומציה',
  work: 'קריירה',
  career: 'קריירה',
}

// Tags removed because a series replaced them. Their pages would otherwise be
// empty soft-404s too, so send them to the first post of the series.
const retiredTagRedirects = {
  'what-to-know-as-a-student': '/blog/tests',
  'מה-כדאי-לסטודנט-לדעת': '/blog/tests',
}

const securityHeaders = [
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\n/g, ''),
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Feature-Policy
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

/**
 * @type {import('next/dist/next-server/server/config').NextConfig}
 **/
module.exports = () => {
  const plugins = [withContentlayer, withBundleAnalyzer]
  return plugins.reduce((acc, next) => next(acc), {
    reactStrictMode: true,
    pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
    eslint: {
      dirs: ['src', 'scripts'],
    },
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
        },
        {
          protocol: 'https',
          hostname: 'opengraph.githubassets.com',
        },
        {
          protocol: 'https',
          hostname: 'i.ytimg.com',
        },
      ],
    },
    async redirects() {
      return [
        ...Object.entries(convertedTagRedirects).map(([en, he]) => ({
          source: `/tags/${en}`,
          destination: `/tags/${encodeURIComponent(he)}`,
          permanent: true,
        })),
        ...Object.entries(retiredTagRedirects).map(([tag, destination]) => ({
          source: `/tags/${encodeURIComponent(tag)}`,
          destination,
          permanent: true,
        })),
        ...Object.entries(movedPostRedirects).map(([source, destination]) => ({
          source,
          destination,
          permanent: true,
        })),
      ]
    },
    async headers() {
      return [
        {
          source: '/(.*)',
          headers: securityHeaders,
        },
      ]
    },
    webpack: (config, options) => {
      config.module.rules.push({
        test: /\.svg$/,
        use: ['@svgr/webpack'],
      })

      return config
    },
  })
}
