import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SettingsProvider } from "@/providers/settings-provider";
import prisma from "@/lib/prisma";

interface MainLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

async function getFeatureSettings() {
  try {
    const settings = await prisma.settings.findFirst({
      select: {
        reviewsEnabled: true,
        recentlyViewedEnabled: true,
        newsletterEnabled: true,
      },
    });
    return settings || {
      reviewsEnabled: true,
      recentlyViewedEnabled: true,
      newsletterEnabled: true,
    };
  } catch {
    return {
      reviewsEnabled: true,
      recentlyViewedEnabled: true,
      newsletterEnabled: true,
    };
  }
}

export default async function MainLayout({
  children,
  params,
}: MainLayoutProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const featureSettings = await getFeatureSettings();

  return (
    <SettingsProvider initialSettings={featureSettings}>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </SettingsProvider>
  );
}
