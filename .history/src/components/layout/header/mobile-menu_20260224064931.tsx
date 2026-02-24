"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, Instagram, Facebook } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";

export const MobileMenu: React.FC = () => {
  const t = useTranslations("common");
  const tMenu = useTranslations("mobileMenu");
  const tFooter = useTranslations("footer");
  const locale = useLocale();
  const pathname = usePathname();
  const { isMobileMenuOpen, setMobileMenuOpen } = useUIStore();

  const isRTL = locale === 'ar';

  const navigation = [
    { name: t("home"), href: "/" },
    { name: t("shop"), href: "/shop" },
    { name: t("collections"), href: "/collections" },
  ];

  const categories = [
    { name: tFooter("links.necklaces"), href: "/shop?category=necklaces" },
    { name: tFooter("links.rings"), href: "/shop?category=rings" },
    { name: tFooter("links.earrings"), href: "/shop?category=earrings" },
    { name: tFooter("links.bracelets"), href: "/shop?category=bracelets" },
  ];

  // Prevent body scroll
  React.useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const menuVariants = {
    closed: {
      opacity: 0,
      transition: {
        duration: 0.3,
      },
    },
    open: {
      opacity: 1,
      transition: {
        duration: 0.3,
      },
    },
  };

  const linkVariants = {
    closed: { opacity: 0, x: isRTL ? 20 : -20 },
    open: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.1 + i * 0.05,
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    }),
  };

  return (
    <AnimatePresence>
      {isMobileMenuOpen && (
        <motion.div
          initial="closed"
          animate="open"
          exit="closed"
          variants={menuVariants}
          className="fixed inset-0 z-[var(--z-modal)] bg-white lg:hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between h-20 px-6 border-b border-gray-100">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Image
                src="/logo.png"
                alt="Femlura"
                width={140}
                height={136}
                className="h-10 w-auto"
              />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 -mr-2 rtl:-ml-2 rtl:mr-0"
              aria-label={t("closeMenu")}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <div className="px-6 py-8 overflow-y-auto h-[calc(100vh-80px)]">
            {/* Main Navigation */}
            <nav className="mb-10">
              {navigation.map((item, i) => (
                <motion.div
                  key={item.name}
                  custom={i}
                  variants={linkVariants}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "block py-3 font-heading text-3xl transition-colors hover:text-gold",
                      pathname === item.href && "text-gold"
                    )}
                  >
                    {item.name}
                  </Link>
                </motion.div>
              ))}
            </nav>

            {/* Categories */}
            <motion.div
              custom={navigation.length}
              variants={linkVariants}
              className="border-t border-gray-100 pt-8 mb-10"
            >
              <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4">
                {tMenu("categories")}
              </h3>
              <div className="space-y-3">
                {categories.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-lg hover:text-gold transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Language Switcher */}
            <motion.div
              custom={navigation.length + 1}
              variants={linkVariants}
            >
              <LanguageSwitcher variant="mobile" />
            </motion.div>

            {/* Footer */}
            <motion.div
              custom={navigation.length + 2}
              variants={linkVariants}
              className="border-t border-gray-100 pt-8 mt-6"
            >
              {/* Social */}
              <div className="flex items-center gap-4 mb-6">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-gray-200 hover:border-black transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-gray-200 hover:border-black transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              </div>

              {/* Contact */}
              <p className="text-sm text-gray-500">
                {tMenu("contactQuestion")}{" "}
                <a
                  href="mailto:hello@femlura.com"
                  className="text-black hover:text-gold transition-colors"
                >
                  hello@femlura.com
                </a>
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
