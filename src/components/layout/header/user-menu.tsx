"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { signOut } from "next-auth/react";
import { User, Package, MapPin, LogOut, Shield } from "lucide-react";

interface UserMenuProps {
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
}

export const UserMenu: React.FC<UserMenuProps> = ({ user }) => {
  const t = useTranslations("userMenu");
  const tCommon = useTranslations("common");
  const [isOpen, setIsOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="hidden sm:flex p-2 transition-opacity hover:opacity-60"
        aria-label={tCommon("account")}
      >
        <User className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="absolute end-0 top-full mt-2 w-56 bg-white border border-gray-100 shadow-lg z-50">
          <div className="p-4 border-b border-gray-100">
            <p className="font-medium text-sm truncate">
              {user.name || t("user")}
            </p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>

          <nav className="p-2">
            <Link
              href="/account"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User className="w-4 h-4" />
              {t("myProfile")}
            </Link>
            <Link
              href="/account/orders"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Package className="w-4 h-4" />
              {t("myOrders")}
            </Link>
            <Link
              href="/account/addresses"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              {t("myAddresses")}
            </Link>

            {user.role === "ADMIN" && (
              <a
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm text-gold hover:bg-gold/5 transition-colors"
              >
                <Shield className="w-4 h-4" />
                {t("adminDashboard")}
              </a>
            )}
          </nav>

          <div className="p-2 border-t border-gray-100">
            <button
              onClick={() => {
                setIsOpen(false);
                signOut({ callbackUrl: "/" });
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {tCommon("signOut")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
