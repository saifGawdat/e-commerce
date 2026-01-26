export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { CheckoutForm } from "./checkout-form";
import { getPageSeo } from "@/lib/get-page-seo";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo("checkout");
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
      url: `${siteUrl}/checkout`,
    },
  };
}

async function getSettings() {
  const settings = await prisma.settings.findFirst();
  return settings || {
    whatsappEnabled: true,
    whatsappNumber: "+201234567890",
    paymobEnabled: false,
    paymobApiKey: null,
  };
}

export default async function CheckoutPage() {
  const settings = await getSettings();

  return (
    <div className="pt-24">
      {/* Hero */}
      <div className="bg-champagne-light py-12 text-center">
        <div className="container-luxury">
          <h1 className="font-heading text-h2">Checkout</h1>
        </div>
      </div>

      <div className="container-luxury section-padding-sm">
        <CheckoutForm
          whatsappEnabled={settings.whatsappEnabled}
          whatsappNumber={settings.whatsappNumber || "+201234567890"}
          paymobEnabled={settings.paymobEnabled}
        />
      </div>
    </div>
  );
}
