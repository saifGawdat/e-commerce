import { Metadata } from "next";
import { getPageSeo } from "@/lib/get-page-seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const seo = await getPageSeo("wishlist", locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title: `${seo.metaTitle} | Femlura`,
      description: seo.metaDescription,
      url: `${siteUrl}/wishlist`,
    },
  };
}

export default function WishlistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
