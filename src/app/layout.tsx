import type { Metadata, Viewport } from "next";
import { Playfair_Display, DM_Sans, Cormorant_Garamond, Cairo } from "next/font/google";
import { Toaster } from "sonner";
import { JsonLd } from "@/components/seo/json-ld";
import { SessionProvider } from "@/components/providers/session-provider";
import { AnalyticsProvider } from "@/providers/analytics-provider";
import {
  getSeoSettings,
  generateOrganizationSchema,
  generateWebsiteSchema,
  generateLocalBusinessSchema,
} from "@/lib/get-seo-settings";
import { getAnalyticsSettings } from "@/lib/get-analytics-settings";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-accent",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();

  return {
    metadataBase: new URL(seo.siteUrl),
    title: {
      default: `${seo.siteName} | ${seo.tagline}`,
      template: `%s | ${seo.siteName}`,
    },
    description: seo.siteDescription,
    keywords: seo.siteKeywords,
    authors: [{ name: seo.siteName, url: seo.siteUrl }],
    creator: seo.siteName,
    publisher: seo.siteName,
    category: "Jewelry",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: seo.siteUrl,
      languages: {
        "en-US": `${seo.siteUrl}/en`,
        "ar-EG": `${seo.siteUrl}/ar`,
      },
    },
    openGraph: {
      type: "website",
      locale: seo.locale,
      alternateLocale: seo.alternateLocale,
      url: seo.siteUrl,
      siteName: seo.siteName,
      title: `${seo.siteName} | ${seo.tagline}`,
      description: seo.siteDescription,
      images: [
        {
          url: seo.ogImage,
          width: 1200,
          height: 630,
          alt: `${seo.siteName} - ${seo.tagline}`,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: seo.twitterHandle,
      creator: seo.twitterHandle,
      title: `${seo.siteName} | ${seo.tagline}`,
      description: seo.siteDescription,
      images: {
        url: seo.ogImage,
        alt: `${seo.siteName} - ${seo.tagline}`,
      },
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        noimageindex: false,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      shortcut: "/favicon-16x16.png",
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      other: [
        {
          rel: "mask-icon",
          url: "/safari-pinned-tab.svg",
          color: "#D4AF37",
        },
      ],
    },
    manifest: "/manifest.json",
    verification: seo.googleVerification
      ? { google: seo.googleVerification }
      : undefined,
    other: {
      "msapplication-TileColor": "#000000",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const seo = await getSeoSettings();
  const analyticsSettings = await getAnalyticsSettings();

  const organizationSchema = generateOrganizationSchema(seo);
  const websiteSchema = generateWebsiteSchema(seo);
  const localBusinessSchema = generateLocalBusinessSchema(seo);

  return (
    <html className={`${playfair.variable} ${dmSans.variable} ${cormorant.variable} ${cairo.variable}`}>
      <head>
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
        <JsonLd data={localBusinessSchema} />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <SessionProvider>
          <AnalyticsProvider initialSettings={analyticsSettings}>
            {children}
          </AnalyticsProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#000",
                color: "#fff",
                border: "none",
              },
            }}
          />
        </SessionProvider>
      </body>
    </html>
  );
}
