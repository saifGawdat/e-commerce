"use client";

import * as React from "react";
import Image from "next/image";
import { Instagram, Plus, Trash2, GripVertical, Save, Link, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { toast } from "sonner";

interface InstagramImage {
  id: string;
  url: string;
  order: number;
}

interface InstagramManagerProps {
  initialData: {
    settings: {
      id: string;
      enabled: boolean;
      handle: string;
      url: string;
    };
    images: InstagramImage[];
  };
}

export const InstagramManager: React.FC<InstagramManagerProps> = ({
  initialData,
}) => {
  const [enabled, setEnabled] = React.useState(initialData.settings.enabled);
  const [handle, setHandle] = React.useState(initialData.settings.handle);
  const [url, setUrl] = React.useState(initialData.settings.url);
  const [images, setImages] = React.useState<InstagramImage[]>(initialData.images);
  const [newImageUrl, setNewImageUrl] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [isAddingImage, setIsAddingImage] = React.useState(false);
  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initialData.settings.id,
          instagramFeedEnabled: enabled,
          instagramHandle: handle,
          instagramUrl: url,
        }),
      });

      if (!response.ok) throw new Error("Failed to save");
      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddImage = async () => {
    if (!newImageUrl.trim()) {
      toast.error("Please enter an image URL");
      return;
    }

    setIsAddingImage(true);
    try {
      const response = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: newImageUrl.trim() }),
      });

      if (!response.ok) throw new Error("Failed to add image");

      const { image } = await response.json();
      setImages((prev) => [...prev, image]);
      setNewImageUrl("");
      toast.success("Image added successfully");
    } catch (error) {
      toast.error("Failed to add image");
    } finally {
      setIsAddingImage(false);
    }
  };

  const handleDeleteImage = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/instagram?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      setImages((prev) => prev.filter((img) => img.id !== id));
      toast.success("Image deleted");
    } catch (error) {
      toast.error("Failed to delete image");
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...images];
    const draggedItem = newImages[draggedIndex];
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedItem);

    // Update order values
    const reorderedImages = newImages.map((img, i) => ({
      ...img,
      order: i,
    }));

    setImages(reorderedImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = async () => {
    setDraggedIndex(null);

    // Save new order to database
    try {
      const response = await fetch("/api/admin/instagram", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: images.map((img, i) => ({ id: img.id, order: i })),
        }),
      });

      if (!response.ok) throw new Error("Failed to reorder");
    } catch (error) {
      toast.error("Failed to save new order");
    }
  };

  return (
    <div className="space-y-8">
      {/* Settings Section */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Instagram className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-medium">Feed Settings</h2>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-500"></div>
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <BoxedInput
            label="Instagram Handle"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@femlura"
          />
          <BoxedInput
            label="Instagram URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://instagram.com/femlura"
          />
        </div>

        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">
            {enabled ? "Section is visible on homepage" : "Section is hidden from homepage"}
          </p>
          <Button onClick={handleSaveSettings} isLoading={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </section>

      {/* Images Section */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-lg font-medium">Feed Images</h2>
          <span className="text-sm text-gray-500">({images.length}/6 recommended)</span>
        </div>

        {/* Add New Image */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1">
            <BoxedInput
              placeholder="Paste image URL (e.g., https://...)"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddImage()}
            />
          </div>
          <Button onClick={handleAddImage} isLoading={isAddingImage}>
            <Plus className="w-4 h-4 mr-2" />
            Add Image
          </Button>
        </div>

        {/* Image Grid */}
        {images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <div
                key={image.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`group relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-move ${
                  draggedIndex === index ? "opacity-50" : ""
                }`}
              >
                <Image
                  src={image.url}
                  alt={`Instagram image ${index + 1}`}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors">
                  <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow">
                      <GripVertical className="w-4 h-4 text-gray-500" />
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleDeleteImage(image.id)}
                      className="w-8 h-8 bg-red-500 text-white rounded-lg flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-white bg-black/60 px-2 py-1 rounded">
                      #{index + 1}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
            <Instagram className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No images added yet</p>
            <p className="text-sm text-gray-400">
              Add images above to display in the Instagram feed section
            </p>
          </div>
        )}

        <p className="text-sm text-gray-500 mt-4">
          Drag and drop to reorder images. We recommend 6 images for the best layout.
        </p>
      </section>

      {/* Preview Link */}
      <div className="flex justify-center">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          Preview on Homepage
        </a>
      </div>
    </div>
  );
};
