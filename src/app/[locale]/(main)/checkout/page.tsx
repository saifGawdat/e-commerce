export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CheckoutForm } from "./checkout-form";
import { getPageSeo } from "@/lib/get-page-seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const seo = await getPageSeo("checkout", locale);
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
  try {
    const settings = await prisma.settings.findFirst();
    return settings || {
      whatsappEnabled: true,
      whatsappNumber: "+201234567890",
      paymobEnabled: false,
      paymobApiKey: null,
      codEnabled: true,
      shippingFee: 50,
      freeShippingThreshold: 5000,
      loyaltyEnabled: false,
      giftCardsEnabled: false,
    };
  } catch {
    return {
      whatsappEnabled: true,
      whatsappNumber: "+201234567890",
      paymobEnabled: false,
      paymobApiKey: null,
      codEnabled: true,
      shippingFee: 50,
      freeShippingThreshold: 5000,
      loyaltyEnabled: false,
      giftCardsEnabled: false,
    };
  }
}

export default async function CheckoutPage() {
  const settings = await getSettings();
  let session = null;
  try {
    session = await auth();
  } catch {}

  // Get user data with default address if logged in
  let userData = null;
  try {
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
          addresses: {
            where: { isDefault: true },
            take: 1,
          },
        },
      });
      if (user) {
        const defaultAddress = user.addresses[0];
        userData = {
          email: user.email,
          name: user.name,
          phone: user.phone,
          address: defaultAddress,
        };
      }
    }
  } catch {}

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
          codEnabled={settings.codEnabled}
          userData={userData}
          shippingFeeBase={Number(settings.shippingFee) || 50}
          freeShippingThreshold={settings.freeShippingThreshold ? Number(settings.freeShippingThreshold) : 5000}
          loyaltyEnabled={settings.loyaltyEnabled}
          giftCardsEnabled={settings.giftCardsEnabled}
        />
      </div>
    </div>
  );
}
