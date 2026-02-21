"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { Search, Heart, ShoppingBag, Menu, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { CartDrawer } from "./cart-drawer";
import { MobileMenu } from "./mobile-menu";
import { SearchModal } from "./search-modal";
import { UserMenu } from "./user-menu";
import { LanguageSwitcher } from "./language-switcher";

export const Header: React.FC = () => {
  const t = useTranslations("common");
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);
  const lastScrollY = React.useRef(0);

  const { data: session } = useSession();
  const { setCartOpen, setMobileMenuOpen, setSearchOpen } = useUIStore();
  const cartItemCount = useCartStore((state) => state.getItemCount());
  const wishlistCount = useWishlistStore((state) => state.items.length);

  const navigation = [
    { name: t("shop"), href: "/shop" },
    { name: t("collections"), href: "/collections" },
    { name: t("blog"), href: "/blog" },
    { name: t("about"), href: "/about" },
    { name: t("contact"), href: "/contact" },
  ];

  // Check if we're on the home page
  const isHomePage = pathname === "/";

  // Set mounted to true after hydration
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Handle scroll behavior
  React.useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Determine if scrolled past threshold
      setIsScrolled(currentScrollY > 50);

      // Hide/show header based on scroll direction (only after scrolling down a bit)
      if (currentScrollY > 100) {
        setIsVisible(currentScrollY < lastScrollY.current);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Determine header style based on page and scroll position
  const headerStyle = isHomePage && !isScrolled
    ? "bg-transparent text-white"
    : "bg-white text-black border-b border-gray-100";

  return (
    <>
      <motion.header
        initial={{ y: 0 }}
        animate={{ y: isVisible ? 0 : -100 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "fixed top-0 left-0 right-0 z-[var(--z-fixed)] transition-all duration-500",
          headerStyle
        )}
      >
        <div className="container-luxury">
          <div className="flex items-center h-20 lg:h-24">
            {/* Left Section - Mobile Menu + Desktop Nav */}
            <div className="flex-1 flex items-center">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 rtl:-mr-2 rtl:ml-0"
                aria-label={t("openMenu")}
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Navigation - Desktop Left */}
              <nav className="hidden lg:flex items-center gap-8">
                {navigation.slice(0, 2).map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "text-sm uppercase tracking-widest luxury-underline",
                      pathname === item.href && "font-medium"
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Center - Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="block">
                <h1 className="font-heading text-2xl lg:text-3xl tracking-wider">
                  FEMLURA
                </h1>
              </Link>
            </div>

            {/* Right Section - Desktop Nav + Actions */}
            <div className="flex-1 flex items-center justify-end gap-4 lg:gap-8">
              {/* Navigation - Desktop Right */}
              <nav className="hidden lg:flex items-center gap-8">
                {navigation.slice(2).map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "text-sm uppercase tracking-widest luxury-underline",
                      pathname === item.href && "font-medium"
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>

              {/* Actions */}
              <div className="flex items-center gap-1 lg:gap-2">
                {/* Language Switcher */}
                <LanguageSwitcher />

                {/* Search */}
                <button
                  onClick={() => setSearchOpen(true)}
                  className="p-2 transition-opacity hover:opacity-60"
                  aria-label={t("search")}
                >
                  <Search className="w-5 h-5" />
                </button>

                {/* Account */}
                {mounted && session ? (
                  <UserMenu user={session.user} />
                ) : (
                  <Link
                    href="/login"
                    className="hidden sm:flex p-2 transition-opacity hover:opacity-60"
                    aria-label={t("signIn")}
                  >
                    <User className="w-5 h-5" />
                  </Link>
                )}

                {/* Wishlist */}
                <Link
                  href="/wishlist"
                  className="hidden sm:flex p-2 relative transition-opacity hover:opacity-60"
                  aria-label={t("wishlist")}
                >
                  <Heart className="w-5 h-5" />
                  {mounted && wishlistCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-black text-[10px] flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                {/* Cart */}
                <button
                  onClick={() => setCartOpen(true)}
                  className="p-2 relative transition-opacity hover:opacity-60"
                  aria-label={t("cart")}
                >
                  <ShoppingBag className="w-5 h-5" />
                  {mounted && cartItemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-black text-[10px] flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Mobile Menu */}
      <MobileMenu />

      {/* Search Modal */}
      <SearchModal />
    </>
  );
};
