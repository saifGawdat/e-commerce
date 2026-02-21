"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { Instagram, Facebook, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFeatureSettings } from "@/providers/settings-provider";

export const Footer: React.FC = () => {
  const t = useTranslations("footer");
  const { settings } = useFeatureSettings();
  const [email, setEmail] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState("");

  const footerLinks = {
    shop: [
      { name: t("links.allJewelry"), href: "/shop" },
      { name: t("links.necklaces"), href: "/shop?category=necklaces" },
      { name: t("links.rings"), href: "/shop?category=rings" },
      { name: t("links.earrings"), href: "/shop?category=earrings" },
      { name: t("links.bracelets"), href: "/shop?category=bracelets" },
    ],
    company: [
      { name: t("links.aboutUs"), href: "/about" },
      { name: t("links.collections"), href: "/collections" },
      { name: t("links.blog"), href: "/blog" },
      { name: t("links.contact"), href: "/contact" },
    ],
    help: [
      { name: t("links.shippingReturns"), href: "/shipping" },
      { name: t("links.sizeGuide"), href: "/size-guide" },
      { name: t("links.careInstructions"), href: "/care" },
      { name: t("links.faq"), href: "/faq" },
      { name: t("links.trackOrder"), href: "/track-order" },
    ],
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage(t("newsletter.success"));
        setEmail("");
      } else {
        setMessage(t("newsletter.error"));
      }
    } catch (error) {
      setMessage(t("newsletter.error"));
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setMessage(""), 5000);
    }
  };

  return (
    <footer className="bg-black text-white">
      {/* Newsletter Section */}
      {settings.newsletterEnabled && (
        <div className="border-b border-white/10">
          <div className="container-luxury section-padding-sm">
            <div className="max-w-2xl mx-auto text-center">
              <h3 className="font-heading text-3xl lg:text-4xl mb-4">
                {t("newsletter.title")}
              </h3>
              <p className="text-gray-400 mb-8">
                {t("newsletter.description")}
              </p>
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("newsletter.placeholder")}
                  className="flex-1 bg-transparent border-b border-white/30 py-3 text-white placeholder:text-gray-500 focus:border-gold focus:outline-none transition-colors"
                  required
                />
                <Button
                  type="submit"
                  variant="outline"
                  isLoading={isSubmitting}
                  className="border-white text-white hover:bg-white hover:text-black"
                >
                  {t("newsletter.subscribe")}
                  <ArrowRight className="w-4 h-4 ms-2 rtl:rotate-180" />
                </Button>
              </form>
              {message && (
                <p className="mt-4 text-sm text-gold">{message}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Footer */}
      <div className="container-luxury section-padding-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 lg:gap-16">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-8 lg:mb-0">
            <Link href="/" className="inline-block mb-6">
              <Image
                src="/logo.png"
                alt="Femlura"
                width={140}
                height={136}
                className="h-12 w-auto brightness-0 invert"
              />
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              {t("brand.tagline")}
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                aria-label="TikTok"
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="text-xs uppercase tracking-widest mb-6">{t("sections.shop")}</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-xs uppercase tracking-widest mb-6">{t("sections.company")}</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div>
            <h4 className="text-xs uppercase tracking-widest mb-6">{t("sections.help")}</h4>
            <ul className="space-y-3">
              {footerLinks.help.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs uppercase tracking-widest mb-6">{t("sections.contact")}</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <a
                  href="mailto:hello@femlura.com"
                  className="hover:text-white transition-colors"
                >
                  hello@femlura.com
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/201234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {t("links.whatsapp")}
                </a>
              </li>
              <li>{t("links.location")}</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-16 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} {t("copyright")}
            </p>
            <div className="flex items-center gap-6 text-xs text-gray-500">
              <Link href="/privacy" className="hover:text-white transition-colors">
                {t("links.privacyPolicy")}
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                {t("links.termsOfService")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
