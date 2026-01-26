import { Metadata } from "next";
import { siteConfig } from "@/lib/seo.config";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved Femlura jewelry pieces. Keep track of your favorite necklaces, rings, earrings, and bracelets.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Wishlist | Femlura",
    description: "Your saved Femlura jewelry favorites.",
    url: `${siteConfig.url}/wishlist`,
  },
};

export default function WishlistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
