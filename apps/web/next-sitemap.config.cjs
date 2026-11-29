
function getSiteUrl() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://invoice-reminder-gray-tau.vercel.app';

  return siteUrl.startsWith('http')
    ? siteUrl
    : `https://${siteUrl}`;
}

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: getSiteUrl(),
  generateRobotsTxt: true,
  autoLastmod: false,
  changefreq: 'weekly',
  priority: 0.7,

  exclude: [
    '/admin',
    '/admin/*',
    '/about',
    '/dashboard',
    '/dashboard/*',
    '/auth/*',
    '/api/*',
    '/login',
    '/sign-up',
    '/forgot-password',
    '/update-password',
    '/private-items',
    '/private-item/*',
  ],

  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/dashboard',
          '/auth/',
          '/api/',
          '/private-items',
          '/private-item/',
          '/update-password',
        ],
      },
    ],
  },
};
