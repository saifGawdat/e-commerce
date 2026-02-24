"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Globe } from "lucide-react";
import { locales, localeNames, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  variant?: "desktop" | "mobile";
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = "desktop",
}) => {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLocaleChange = (newLocale: Locale) => {
    router.replace(pathname, { locale: newLocale });
    setIsOpen(false);
  };

  if (variant === "mobile") {
    return (
      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4">
          Language
        </h3>
        <div className="flex gap-2">
          {locales.map((loc) => (
            <button
              key={loc}
              onClick={() => handleLocaleChange(loc)}
              className={cn(
                "flex-1 py-3 text-center border transition-colors",
                locale === loc
                  ? "border-black bg-black text-white"
                  : "border-gray-200 hover:border-black"
              )}
            >
              {localeNames[loc]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 transition-opacity hover:opacity-60 flex items-center gap-1"
        aria-label="Change language"
      >
        <Globe className="w-5 h-5" />
        <span className="hidden lg:inline text-xs uppercase tracking-wider">
          {locale}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-100 shadow-lg z-50 text-accent-foreground">
          {locales.map((loc) => (
            <button
              key={loc}
              onClick={() => handleLocaleChange(loc)}
              className={cn(
                "w-full px-4 py-3 text-sm text-left transition-colors flex items-center justify-between",
                locale === loc
                  ? "bg-gray-50 text-gold"
                  : "hover:bg-gray-50"
              )}
            >
              <span>{localeNames[loc]}</span>
              {locale === loc && (
                <span className="w-2 h-2 bg-gold rounded-full" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
