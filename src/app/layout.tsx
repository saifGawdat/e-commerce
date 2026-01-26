import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, Cormorant_Garamond } from "next/font/google";
import { Toaster } from "sonner";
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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Femlura | The Art of Elegance",
    template: "%s | Femlura",
  },
  description:
    "Discover exquisite jewelry crafted with passion. Femlura offers timeless necklaces, rings, earrings, and bracelets that celebrate the beauty of every woman.",
  keywords: [
    "jewelry",
    "luxury jewelry",
    "gold jewelry",
    "diamond jewelry",
    "necklaces",
    "rings",
    "earrings",
    "bracelets",
    "Egypt",
    "Femlura",
  ],
  authors: [{ name: "Femlura" }],
  creator: "Femlura",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "Femlura",
    title: "Femlura | The Art of Elegance",
    description:
      "Discover exquisite jewelry crafted with passion. Femlura offers timeless necklaces, rings, earrings, and bracelets.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Femlura - The Art of Elegance",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Femlura | The Art of Elegance",
    description:
      "Discover exquisite jewelry crafted with passion. Femlura offers timeless necklaces, rings, earrings, and bracelets.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${cormorant.variable}`}>
      <body className="font-body antialiased">
        {children}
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
      </body>
    </html>
  );
}
