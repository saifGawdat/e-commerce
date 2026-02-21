import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { SettingsProvider } from "@/providers/settings-provider";
import { EngagementProvider } from "@/providers/engagement-provider";
import { SocialProofPopup, ExitIntentPopup, SpinWheelPopup } from "@/components/engagement";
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
        instagramFeedEnabled: true,
        flashSalesEnabled: true,
        blogEnabled: true,
        whatsappEnabled: true,
        whatsappNumber: true,
      },
    });
    return settings || {
      reviewsEnabled: true,
      recentlyViewedEnabled: true,
      newsletterEnabled: true,
      instagramFeedEnabled: true,
      flashSalesEnabled: true,
      blogEnabled: true,
      whatsappEnabled: true,
      whatsappNumber: "+201234567890",
    };
  } catch {
    return {
      reviewsEnabled: true,
      recentlyViewedEnabled: true,
      newsletterEnabled: true,
      instagramFeedEnabled: true,
      flashSalesEnabled: true,
      blogEnabled: true,
      whatsappEnabled: true,
      whatsappNumber: "+201234567890",
    };
  }
}

async function getEngagementSettings() {
  try {
    const settings = await prisma.settings.findFirst({
      select: {
        socialProofEnabled: true,
        socialProofDisplayDuration: true,
        socialProofIntervalMin: true,
        socialProofIntervalMax: true,
        exitIntentEnabled: true,
        exitIntentDiscountType: true,
        exitIntentDiscountValue: true,
        exitIntentCooldownHours: true,
        exitIntentHeadlineEn: true,
        exitIntentHeadlineAr: true,
        liveVisitorsEnabled: true,
        liveVisitorsMinFake: true,
        liveVisitorsMaxFake: true,
        recommendationsEnabled: true,
        recommendationsLimit: true,
        recommendationsType: true,
        whatsappUpdatesEnabled: true,
        whatsappUpdateOnConfirm: true,
        whatsappUpdateOnShip: true,
        whatsappUpdateOnDeliver: true,
        spinWheelEnabled: true,
        spinWheelTriggerDelay: true,
        spinWheelCooldownDays: true,
        spinWheelPrizes: true,
        spinWheelCaptureField: true,
        stockAlertEnabled: true,
        stockAlertThreshold: true,
        stockAlertShowExact: true,
      },
    });

    if (!settings) return undefined;

    return {
      ...settings,
      exitIntentDiscountValue: settings.exitIntentDiscountValue
        ? Number(settings.exitIntentDiscountValue)
        : 10,
    };
  } catch {
    return undefined;
  }
}

export default async function MainLayout({
  children,
  params,
}: MainLayoutProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [featureSettings, engagementSettings] = await Promise.all([
    getFeatureSettings(),
    getEngagementSettings(),
  ]);

  return (
    <SettingsProvider initialSettings={featureSettings}>
      <EngagementProvider initialSettings={engagementSettings}>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
        {featureSettings.whatsappEnabled && (
          <WhatsAppButton
            whatsappNumber={featureSettings.whatsappNumber || "+201234567890"}
          />
        )}
        <SocialProofPopup />
        <ExitIntentPopup />
        <SpinWheelPopup />
      </EngagementProvider>
    </SettingsProvider>
  );
}
