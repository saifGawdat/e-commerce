"use client";

import * as React from "react";
import { Search, Edit2, Check, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { toast } from "sonner";

interface PageSeoItem {
  page: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogImage: string | null;
  isCustomized: boolean;
}

interface PageSeoListProps {
  initialData: PageSeoItem[];
}

const pageLabels: Record<string, string> = {
  home: "Home Page",
  shop: "Shop Page",
  about: "About Us",
  contact: "Contact Page",
  collections: "Collections Page",
  blog: "Blog Page",
  cart: "Shopping Cart",
  wishlist: "Wishlist",
  checkout: "Checkout",
};

export const PageSeoList: React.FC<PageSeoListProps> = ({ initialData }) => {
  const [data, setData] = React.useState(initialData);
  const [editingPage, setEditingPage] = React.useState<string | null>(null);
  const [formData, setFormData] = React.useState<PageSeoItem | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const handleEdit = (item: PageSeoItem) => {
    setEditingPage(item.page);
    setFormData({ ...item });
  };

  const handleCancel = () => {
    setEditingPage(null);
    setFormData(null);
  };

  const handleSave = async () => {
    if (!formData) return;

    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/seo/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to save");
      }

      setData((prev) =>
        prev.map((item) =>
          item.page === formData.page
            ? { ...formData, isCustomized: true }
            : item
        )
      );

      toast.success("SEO settings saved");
      setEditingPage(null);
      setFormData(null);
    } catch (error) {
      toast.error("Failed to save SEO settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async (page: string) => {
    if (!confirm("Reset to default SEO settings for this page?")) return;

    try {
      const response = await fetch(`/api/admin/seo/pages?page=${page}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to reset");
      }

      // Refresh page to get defaults
      window.location.reload();
    } catch (error) {
      toast.error("Failed to reset SEO settings");
    }
  };

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div
          key={item.page}
          className="bg-white rounded-lg border border-gray-200 p-6"
        >
          {editingPage === item.page ? (
            // Edit Mode
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-gold" />
                  <h3 className="font-medium">{pageLabels[item.page]}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    isLoading={isSaving}
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                </div>
              </div>

              <BoxedInput
                label="Meta Title"
                value={formData?.metaTitle || ""}
                onChange={(e) =>
                  setFormData((prev) =>
                    prev ? { ...prev, metaTitle: e.target.value } : null
                  )
                }
                placeholder="Page title for search engines"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Description
                </label>
                <textarea
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
                  rows={3}
                  value={formData?.metaDescription || ""}
                  onChange={(e) =>
                    setFormData((prev) =>
                      prev ? { ...prev, metaDescription: e.target.value } : null
                    )
                  }
                  placeholder="Description shown in search results (150-160 characters)"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData?.metaDescription?.length || 0} characters
                  (recommended: 150-160)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Keywords
                </label>
                <textarea
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
                  rows={2}
                  value={formData?.metaKeywords || ""}
                  onChange={(e) =>
                    setFormData((prev) =>
                      prev ? { ...prev, metaKeywords: e.target.value } : null
                    )
                  }
                  placeholder="Comma-separated keywords"
                />
              </div>

              <BoxedInput
                label="OG Image URL (optional)"
                value={formData?.ogImage || ""}
                onChange={(e) =>
                  setFormData((prev) =>
                    prev ? { ...prev, ogImage: e.target.value } : null
                  )
                }
                placeholder="/og-image.jpg or https://..."
              />
            </div>
          ) : (
            // View Mode
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-gold" />
                  <h3 className="font-medium">{pageLabels[item.page]}</h3>
                  {item.isCustomized && (
                    <span className="text-xs bg-gold/10 text-gold px-2 py-0.5 rounded">
                      Customized
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {item.isCustomized && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleReset(item.page)}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Reset
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(item)}
                  >
                    <Edit2 className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-500">Title:</span>
                  <p className="text-gray-900">{item.metaTitle}</p>
                </div>
                <div>
                  <span className="text-gray-500">Description:</span>
                  <p className="text-gray-700 line-clamp-2">
                    {item.metaDescription}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Keywords:</span>
                  <p className="text-gray-600 text-xs line-clamp-1">
                    {item.metaKeywords}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
