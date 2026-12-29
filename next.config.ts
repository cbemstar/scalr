import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import path from "path";

/** Pages of the live site, served from src/app/v4 at these clean URLs. */
const V4_PAGES = [
  "/",
  "/about",
  "/blog",
  "/blog/:slug",
  "/contact",
  "/start",
  "/monthly-support",
  "/renders",
  "/renders/preview/:id",
  "/renders/:slug",
  "/work",
  "/work/:slug",
  "/nz-small-business-statistics",
  "/clients/:id",
  "/privacy",
  "/cookies",
  "/web-design-christchurch",
  "/seo-christchurch",
  "/google-ads-christchurch",
  "/websites-for-tradies",
  "/email-marketing",
  "/terms",
  "/security",
  "/legal/business",
];

/**
 * Interactive 3D (the /renders/interactive-3d page, the 3D prices, and its links and mentions on
 * other pages) is on the live site. Change to false to take it off; previews still show it.
 */
const INTERACTIVE_3D_LIVE = true;
/**
 * The 3D home configurator page for small-home builders (/renders/3d-home-configurator) and the links
 * to it. Change to false to take them off the live site; previews still show them.
 */
const HOME_CONFIGURATOR_LIVE = true;
/**
 * The explorable home (/3d/explore): watch a sample home go up, walk through it, pull it apart, and
 * change its finishes. Not on the live site yet. Change to true to put it there; previews show it now.
 */
const EXPLORE_HOME_LIVE = false;
const isReview = process.env.VERCEL_ENV !== "production";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_REVIEW: isReview ? "1" : "",
    NEXT_PUBLIC_INTERACTIVE_3D: INTERACTIVE_3D_LIVE || isReview ? "1" : "",
    NEXT_PUBLIC_EXPLORE_HOME: EXPLORE_HOME_LIVE || isReview ? "1" : "",
    NEXT_PUBLIC_HOME_CONFIGURATOR: HOME_CONFIGURATOR_LIVE || isReview ? "1" : "",
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "scalr.co.nz" }],
        destination: "https://www.scalr.co.nz/:path*",
        permanent: true,
      },
      // The v4 site is served at clean URLs (see rewrites) — send its /v4 addresses there.
      // Page paths only: /v4/visuals/* images in public/ must keep working.
      ...V4_PAGES.map((p) => ({
        source: `/v4${p === "/" ? "" : p}`,
        destination: p,
        permanent: true,
      })),
      // Retired designs and pages → nearest page on the current site.
      ...[
        ["/v2", "/"],
        ["/v3", "/"],
        ["/v3/about", "/about"],
        ["/v3/contact", "/contact"],
        ["/v3/ai-consulting", "/#services"],
        ["/v3/web-design-christchurch", "/web-design-christchurch"],
        ["/v3/article", "/blog"],
        ["/v3/article/:slug", "/blog/:slug"],
        ["/v3/projects", "/work"],
        ["/v3/projects/:slug", "/work"],
        ["/services/integrations", "/monthly-support"],
        // The render service moved to a shorter address that's easy to type from an ad.
        ["/ai-renders", "/renders"],
        ["/ai-renders/:path*", "/renders/:path*"],
        // Old Claude article draft, replaced by the client-info guide.
        ["/blog/anthropic-claude-for-business-nz", "/blog/client-info-chatgpt-claude-safe-nz"],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
      // Other addresses for Karan's admin pages (src/app/admin). Not permanent, so they can change.
      ...[
        ["/clients", "/admin/clients"],
        // Uploading finished renders is part of the job's own page now.
        ["/renders/studio/:id", "/admin/renders/:id?tab=images"],
      ].map(([source, destination]) => ({ source, destination, permanent: false })),
    ];
  },
  async rewrites() {
    return {
      // Before the filesystem, so every clean URL is served by its page in src/app/v4.
      beforeFiles: V4_PAGES.map((p) => ({
        source: p,
        destination: `/v4${p === "/" ? "" : p}`,
      })),
      afterFiles: [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
      ],
    };
  },
  async headers() {
    const security = [
      { key: "X-DNS-Prefetch-Control", value: "on" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
      },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=()",
      },
    ] as const;

    // Render previews and the review tools: never pass the page address on to another site.
    const noReferrer = ["/renders/preview/:path*", "/v4/renders/preview/:path*", "/admin/:path*", "/ai-renders/preview/:path*", "/api/renders/:path*", "/clients/:path*", "/api/clients/:path*"].map((source) => ({
      source,
      headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
    }));

    // One home on its own page, made to sit inside a client's website. This header takes over from
    // X-Frame-Options in every browser that knows it.
    const embeds = [{ source: "/3d/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] }];

    // The pull-apart home's model and pictures sit in a folder named after their contents, so a
    // browser can keep them for good and a second visit downloads nothing.
    const kept = [{ source: "/v4/home-3d/:version([0-9a-f]{10})/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];

    if (process.env.NODE_ENV === "production") {
      return [
        {
          source: "/:path*",
          headers: [
            ...security,
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains; preload",
            },
          ],
        },
        ...noReferrer,
        ...embeds,
        ...kept,
      ];
    }

    return [{ source: "/:path*", headers: [...security] }, ...noReferrer, ...embeds, ...kept];
  },
  skipTrailingSlashRedirect: true,
};

// BotID serves its challenge script through the site's own paths, so ad blockers don't break the bot check on forms.
export default withBotId(nextConfig);
