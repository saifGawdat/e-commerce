import { Metadata } from "next";
import { siteConfig } from "@/lib/seo.config";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description: "Review your selected items in your shopping bag. Complete your purchase of exquisite Femlura jewelry pieces.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Shopping Bag | Femlura",
    description: "Review your selected Femlura jewelry items and proceed to checkout.",
    url: `${siteConfig.url}/cart`,
  },
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
