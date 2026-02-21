"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight, Loader2 } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { debounce, formatPrice } from "@/lib/utils";

interface SearchResult {
  id: string;
  name: string;
  nameAr?: string | null;
  slug: string;
  price: number;
  image?: string;
  images?: { id: string; url: string; alt?: string | null }[];
  category: { id: string; name: string; nameAr?: string | null; slug: string } | string;
}

export const SearchModal: React.FC = () => {
  const t = useTranslations("header");
  const locale = useLocale();
  const isArabic = locale === "ar";
  const router = useRouter();
  const { isSearchOpen, setSearchOpen } = useUIStore();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const popularSearches = [
    t("popularSearchItems.goldNecklace"),
    t("popularSearchItems.diamondRing"),
    t("popularSearchItems.pearlEarrings"),
    t("popularSearchItems.bracelet"),
  ];

  // Focus input when modal opens
  React.useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  // Handle keyboard shortcut
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  // Prevent body scroll
  React.useEffect(() => {
    if (isSearchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSearchOpen]);

  // Search API call (debounced)
  const performSearch = React.useCallback(
    debounce(async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/products?search=${encodeURIComponent(searchQuery)}&limit=5`
        );
        if (response.ok) {
          const data = await response.json();
          setResults(data.data || []);
        }
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  React.useEffect(() => {
    performSearch(query);
  }, [query, performSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleResultClick = () => {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[var(--z-modal-backdrop)] bg-black/60 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 right-0 z-[var(--z-modal)] bg-white"
          >
            <div className="container-luxury">
              {/* Search Form */}
              <form onSubmit={handleSubmit} className="relative">
                <div className="flex items-center h-20 lg:h-24 gap-4">
                  <Search className="w-6 h-6 text-gray-400 flex-shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className="flex-1 text-lg lg:text-xl bg-transparent outline-none placeholder:text-gray-400"
                  />
                  {isLoading && (
                    <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                  )}
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="p-2 text-gray-400 hover:text-black transition-colors"
                    aria-label={t("closeSearch")}
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </form>

              {/* Results or Popular */}
              <div className="border-t border-gray-100 py-6 max-h-[60vh] overflow-y-auto">
                {query.trim() ? (
                  results.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
                        {t("products")}
                      </p>
                      {results.map((result) => (
                        <Link
                          key={result.id}
                          href={`/product/${result.slug}`}
                          onClick={handleResultClick}
                          className="flex items-center gap-4 group"
                        >
                          <div className="relative w-16 h-20 bg-gray-100 flex-shrink-0">
                            <Image
                              src={result.image || result.images?.[0]?.url || "/placeholder.jpg"}
                              alt={result.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">
                              {typeof result.category === "string"
                                ? result.category
                                : (isArabic && result.category?.nameAr)
                                  ? result.category.nameAr
                                  : result.category?.name}
                            </p>
                            <h4 className="font-medium truncate group-hover:text-gold transition-colors">
                              {(isArabic && result.nameAr) ? result.nameAr : result.name}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {formatPrice(result.price)}
                            </p>
                          </div>
                          <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-gold transition-colors rtl:rotate-180" />
                        </Link>
                      ))}
                      <Link
                        href={`/search?q=${encodeURIComponent(query)}`}
                        onClick={handleResultClick}
                        className="flex items-center gap-2 text-sm text-gold hover:underline mt-4"
                      >
                        {t("viewAllResults")}
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </Link>
                    </div>
                  ) : !isLoading ? (
                    <p className="text-gray-500 text-center py-8">
                      {t("noResults", { query })}
                    </p>
                  ) : null
                ) : (
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
                      {t("popularSearches")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {popularSearches.map((term) => (
                        <button
                          key={term}
                          onClick={() => setQuery(term)}
                          className="px-4 py-2 border border-gray-200 text-sm hover:border-black transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Keyboard Hint */}
              <div className="border-t border-gray-100 py-3 flex items-center justify-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px]">⌘</kbd>
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px]">K</kbd>
                  {t("toOpen")}
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px]">ESC</kbd>
                  {t("toClose")}
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
