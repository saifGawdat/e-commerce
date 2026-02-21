import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "./contact-form";
import { Mail, Phone, MapPin, MessageCircle, Clock, Instagram, Facebook } from "lucide-react";
import { getPageSeo } from "@/lib/get-page-seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const seo = await getPageSeo("contact", locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    keywords: seo.metaKeywords,
    alternates: {
      canonical: `${siteUrl}/contact`,
    },
    openGraph: {
      type: "website",
      title: `${seo.metaTitle} | Femlura`,
      description: seo.metaDescription,
      url: `${siteUrl}/contact`,
      siteName: "Femlura",
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    twitter: {
      card: "summary",
      title: `${seo.metaTitle} | Femlura`,
      description: seo.metaDescription,
    },
  };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");

  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            {t("hero.tagline")}
          </p>
          <h1 className="font-heading text-h1 mb-4">{t("hero.title")}</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            {t("hero.description")}
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section-padding bg-white">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Info */}
            <div>
              <h2 className="font-heading text-h3 mb-8">{t("getInTouch")}</h2>

              <div className="space-y-8">
                {/* WhatsApp */}
                <a
                  href="https://wa.me/201234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 group"
                >
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-colors">
                    <MessageCircle className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">{t("whatsappTitle")}</h3>
                    <p className="text-gray-600 text-sm">
                      {t("whatsappDesc")}
                    </p>
                    <p className="text-gold group-hover:underline">
                      +20 123 456 7890
                    </p>
                  </div>
                </a>

                {/* Email */}
                <a
                  href="mailto:hello@femlura.com"
                  className="flex items-start gap-4 group"
                >
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-colors">
                    <Mail className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">{t("emailTitle")}</h3>
                    <p className="text-gray-600 text-sm">
                      {t("emailDesc")}
                    </p>
                    <p className="text-gold group-hover:underline">
                      hello@femlura.com
                    </p>
                  </div>
                </a>

                {/* Phone */}
                <a href="tel:+201234567890" className="flex items-start gap-4 group">
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-colors">
                    <Phone className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">{t("phoneTitle")}</h3>
                    <p className="text-gray-600 text-sm">
                      {t("phoneDesc")}
                    </p>
                    <p className="text-gold group-hover:underline">
                      +20 123 456 7890
                    </p>
                  </div>
                </a>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">{t("visitUs")}</h3>
                    <p className="text-gray-600 text-sm">{t("showroomDesc")}</p>
                    <p className="text-gray-800">
                      123 Luxury Avenue
                      <br />
                      Zamalek, Cairo, Egypt
                    </p>
                  </div>
                </div>

                {/* Business Hours */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">{t("businessHours")}</h3>
                    <div className="text-gray-600 text-sm space-y-1">
                      <p>{t("satThurs")}</p>
                      <p>{t("friday")}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="mt-10 pt-8 border-t border-gray-100">
                <h3 className="font-medium mb-4">{t("followUs")}</h3>
                <div className="flex items-center gap-3">
                  <a
                    href="https://instagram.com/femlura"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 border border-gray-200 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href="https://facebook.com/femlura"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 border border-gray-200 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <h2 className="font-heading text-h3 mb-8">{t("sendMessage")}</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
