"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, SlidersHorizontal, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface FiltersProps {
  categories: Category[];
  selectedCategory?: string;
  priceRange?: [number, number];
  materials?: string[];
  selectedMaterial?: string;
  showInStockOnly?: boolean;
}

export const Filters: React.FC<FiltersProps> = ({
  categories,
  selectedCategory,
  priceRange = [0, 100000],
  materials = ["Gold", "Silver", "Diamond", "Pearl", "Platinum"],
  selectedMaterial,
  showInStockOnly = false,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = React.useState(false);
  const [expandedSections, setExpandedSections] = React.useState<string[]>([
    "category",
    "price",
  ]);

  const [localFilters, setLocalFilters] = React.useState({
    category: selectedCategory || "",
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    material: selectedMaterial || "",
    inStock: showInStockOnly,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    if (localFilters.category) {
      params.set("category", localFilters.category);
    } else {
      params.delete("category");
    }

    if (localFilters.minPrice > 0) {
      params.set("minPrice", localFilters.minPrice.toString());
    } else {
      params.delete("minPrice");
    }

    if (localFilters.maxPrice < priceRange[1]) {
      params.set("maxPrice", localFilters.maxPrice.toString());
    } else {
      params.delete("maxPrice");
    }

    if (localFilters.material) {
      params.set("material", localFilters.material);
    } else {
      params.delete("material");
    }

    if (localFilters.inStock) {
      params.set("inStock", "true");
    } else {
      params.delete("inStock");
    }

    router.push(`/shop?${params.toString()}`);
    setIsOpen(false);
  };

  const clearFilters = () => {
    setLocalFilters({
      category: "",
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
      material: "",
      inStock: false,
    });
    router.push("/shop");
    setIsOpen(false);
  };

  const activeFiltersCount = [
    localFilters.category,
    localFilters.minPrice > 0,
    localFilters.maxPrice < priceRange[1],
    localFilters.material,
    localFilters.inStock,
  ].filter(Boolean).length;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category */}
      <div className="border-b border-gray-100 pb-6">
        <button
          onClick={() => toggleSection("category")}
          className="flex items-center justify-between w-full text-left"
        >
          <span className="text-sm font-medium uppercase tracking-wider">
            Category
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform",
              expandedSections.includes("category") && "rotate-180"
            )}
          />
        </button>
        <AnimatePresence>
          {expandedSections.includes("category") && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-2 mt-4">
                <button
                  onClick={() =>
                    setLocalFilters((prev) => ({ ...prev, category: "" }))
                  }
                  className={cn(
                    "block text-sm transition-colors",
                    !localFilters.category
                      ? "text-gold font-medium"
                      : "text-gray-600 hover:text-black"
                  )}
                >
                  All Categories
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() =>
                      setLocalFilters((prev) => ({
                        ...prev,
                        category: category.slug,
                      }))
                    }
                    className={cn(
                      "block text-sm transition-colors",
                      localFilters.category === category.slug
                        ? "text-gold font-medium"
                        : "text-gray-600 hover:text-black"
                    )}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Price Range */}
      <div className="border-b border-gray-100 pb-6">
        <button
          onClick={() => toggleSection("price")}
          className="flex items-center justify-between w-full text-left"
        >
          <span className="text-sm font-medium uppercase tracking-wider">
            Price
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform",
              expandedSections.includes("price") && "rotate-180"
            )}
          />
        </button>
        <AnimatePresence>
          {expandedSections.includes("price") && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-4 mt-4">
                <input
                  type="number"
                  placeholder="Min"
                  value={localFilters.minPrice || ""}
                  onChange={(e) =>
                    setLocalFilters((prev) => ({
                      ...prev,
                      minPrice: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-gold focus:outline-none"
                />
                <span className="text-gray-400">—</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={localFilters.maxPrice || ""}
                  onChange={(e) =>
                    setLocalFilters((prev) => ({
                      ...prev,
                      maxPrice: parseInt(e.target.value) || priceRange[1],
                    }))
                  }
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-gold focus:outline-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Material */}
      <div className="border-b border-gray-100 pb-6">
        <button
          onClick={() => toggleSection("material")}
          className="flex items-center justify-between w-full text-left"
        >
          <span className="text-sm font-medium uppercase tracking-wider">
            Material
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform",
              expandedSections.includes("material") && "rotate-180"
            )}
          />
        </button>
        <AnimatePresence>
          {expandedSections.includes("material") && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-2 mt-4">
                <button
                  onClick={() =>
                    setLocalFilters((prev) => ({ ...prev, material: "" }))
                  }
                  className={cn(
                    "block text-sm transition-colors",
                    !localFilters.material
                      ? "text-gold font-medium"
                      : "text-gray-600 hover:text-black"
                  )}
                >
                  All Materials
                </button>
                {materials.map((material) => (
                  <button
                    key={material}
                    onClick={() =>
                      setLocalFilters((prev) => ({ ...prev, material }))
                    }
                    className={cn(
                      "block text-sm transition-colors",
                      localFilters.material === material
                        ? "text-gold font-medium"
                        : "text-gray-600 hover:text-black"
                    )}
                  >
                    {material}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* In Stock Only */}
      <div className="pb-6">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={localFilters.inStock}
            onChange={(e) =>
              setLocalFilters((prev) => ({ ...prev, inStock: e.target.checked }))
            }
            className="w-4 h-4 border-gray-300 text-gold focus:ring-gold"
          />
          <span className="text-sm">In Stock Only</span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button variant="outline" onClick={clearFilters} className="flex-1">
          Clear
        </Button>
        <Button onClick={applyFilters} className="flex-1">
          Apply
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden mb-6">
        <Button
          variant="outline"
          onClick={() => setIsOpen(true)}
          className="w-full justify-center"
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filters
          {activeFiltersCount > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-gold text-black text-xs">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        side="left"
        title="Filters"
      >
        <div className="px-6 py-4">
          <FilterContent />
        </div>
      </Drawer>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-32">
          <h3 className="text-lg font-heading mb-6">Filters</h3>
          <FilterContent />
        </div>
      </aside>
    </>
  );
};
