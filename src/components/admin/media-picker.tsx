"use client";

import * as React from "react";
import {
  ImagePlus,
  Trash2,
  Upload,
  X,
  Loader2,
  ImageIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Image from "next/image";

interface MediaFile {
  name: string;
  url: string;
  size: number;
  createdAt: string;
}

interface MediaPickerProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
}

export function MediaPicker({
  value,
  onChange,
  label,
  placeholder = "Select an image",
}: MediaPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<"library" | "upload">("library");
  const [files, setFiles] = React.useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const fetchFiles = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setFiles(data.files);
    } catch {
      toast.error("Failed to load media library");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (open) {
      fetchFiles();
    }
  }, [open, fetchFiles]);

  const handleUpload = async (file: File) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/svg+xml",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Allowed: JPEG, PNG, GIF, WebP, SVG");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large. Maximum size is 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await res.json();
      onChange(data.url);
      setOpen(false);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (filename: string, e: React.MouseEvent) => {
    e.stopPropagation();

    try {
      const res = await fetch(`/api/admin/media?file=${filename}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete");

      setFiles((prev) => prev.filter((f) => f.name !== filename));

      // Clear value if the deleted file was selected
      if (value === `/uploads/${filename}`) {
        onChange("");
      }

      toast.success("Image deleted");
    } catch {
      toast.error("Failed to delete image");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      {value ? (
        <div className="flex items-center gap-3 border border-gray-200 p-3">
          <div className="relative h-16 w-16 shrink-0 bg-gray-50 border border-gray-100">
            <Image
              src={value}
              alt="Selected"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-600 truncate">{value}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(true)}
            >
              Change
            </Button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full border-2 border-dashed border-gray-300 hover:border-gold p-6 flex flex-col items-center gap-2 text-gray-500 hover:text-gold transition-colors"
        >
          <ImagePlus className="w-6 h-6" />
          <span className="text-sm">{placeholder}</span>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Media Library</DialogTitle>
          </DialogHeader>

          {/* Tabs */}
          <div className="flex gap-4 border-b border-gray-200">
            <button
              type="button"
              onClick={() => setTab("library")}
              className={cn(
                "pb-2 text-sm font-medium transition-colors border-b-2 -mb-px",
                tab === "library"
                  ? "border-gold text-gold"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              <ImageIcon className="w-4 h-4 inline-block mr-1.5" />
              Library
            </button>
            <button
              type="button"
              onClick={() => setTab("upload")}
              className={cn(
                "pb-2 text-sm font-medium transition-colors border-b-2 -mb-px",
                tab === "upload"
                  ? "border-gold text-gold"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              <Upload className="w-4 h-4 inline-block mr-1.5" />
              Upload
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {tab === "library" && (
              <div>
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-gold" />
                  </div>
                ) : files.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <ImageIcon className="w-10 h-10 mb-2" />
                    <p className="text-sm">No images uploaded yet</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2"
                      onClick={() => setTab("upload")}
                    >
                      Upload one
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 py-2">
                    {files.map((file) => (
                      <button
                        key={file.name}
                        type="button"
                        onClick={() => {
                          onChange(file.url);
                          setOpen(false);
                        }}
                        className={cn(
                          "group relative aspect-square border overflow-hidden transition-all hover:ring-2 hover:ring-gold",
                          value === file.url
                            ? "ring-2 ring-gold"
                            : "border-gray-200"
                        )}
                      >
                        <Image
                          src={file.url}
                          alt={file.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                        <div
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => handleDelete(file.name, e)}
                        >
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600">
                            <Trash2 className="w-3 h-3" />
                          </span>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] px-1.5 py-1 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                          {formatSize(file.size)}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "upload" && (
              <div className="py-2">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-lg p-12 flex flex-col items-center gap-3 cursor-pointer transition-colors",
                    isDragging
                      ? "border-gold bg-gold/5"
                      : "border-gray-300 hover:border-gold",
                    isUploading && "pointer-events-none opacity-60"
                  )}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-8 h-8 animate-spin text-gold" />
                      <p className="text-sm text-gray-600">Uploading...</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-gray-400" />
                      <div className="text-center">
                        <p className="text-sm font-medium text-gray-700">
                          Drop an image here or click to browse
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          JPEG, PNG, GIF, WebP, SVG (max 5MB)
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
