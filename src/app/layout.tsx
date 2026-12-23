import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@/components/cookies/analytics";
import { MetaPixel } from "@/components/meta/meta-pixel";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { buildSiteJsonLdGraph } from "@/lib/structured-data";
import "./globals.css";
import { cn } from "@/lib/utils";

/** The Scalr wordmark. Text faces load with the site layout (src/app/v4/fonts.ts). */
const scalrLogo = localFont({
  src: "./fonts/scalr.woff2",
  variable: "--font-logo",
  display: "swap",
});

export const viewport: Viewport = {
  viewportFit: "cover",
};

const defaultTitle = `${siteConfig.name} — ${siteConfig.tagline}`;

export const metadata: Metadata = {
  title: {
    default: defaultTitle,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: defaultTitle,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: "/social/scalr-share.jpg",
        width: 1200,
        height: 630,
        alt: defaultTitle,
      },
    ],
  },
  // Title, description and image come from each page's own openGraph values.
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-NZ"
      className={cn(
        "h-full antialiased font-sans",
        scalrLogo.variable
      )}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <JsonLd data={buildSiteJsonLdGraph(siteConfig)} />
        <Analytics />
        <MetaPixel />
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
