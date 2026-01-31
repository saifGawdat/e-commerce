"use client";

import * as React from "react";
import {
  Bell,
  Mail,
  Smartphone,
  TrendingDown,
  Package,
  Loader2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface NotificationPreferences {
  wishlistPriceDrop: boolean;
  wishlistBackInStock: boolean;
  emailNotifications: boolean;
  whatsappNotifications: boolean;
  preferredEmail: string | null;
  preferredPhone: string | null;
}

export default function NotificationsPage() {
  const [preferences, setPreferences] = React.useState<NotificationPreferences | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await fetch("/api/notifications/preferences");
        const data = await response.json();

        if (data.error) {
          setError(data.error);
        } else {
          setPreferences(data.preferences);
        }
      } catch {
        setError("Failed to load preferences");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const handleSave = async () => {
    if (!preferences) return;

    setIsSaving(true);
    try {
      const response = await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preferences),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to save preferences");
        return;
      }

      toast.success("Preferences saved successfully");
    } catch {
      toast.error("Failed to save preferences");
    } finally {
      setIsSaving(false);
    }
  };

  const updatePreference = (key: keyof NotificationPreferences, value: any) => {
    if (!preferences) return;
    setPreferences({ ...preferences, [key]: value });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Bell className="w-6 h-6 text-gold" />
        <h1 className="text-2xl font-heading">Notification Preferences</h1>
      </div>

      {preferences && (
        <>
          {/* Notification Types */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
            <h3 className="font-semibold">What would you like to be notified about?</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium">Price Drops</p>
                    <p className="text-sm text-gray-500">
                      Get notified when items in your wishlist go on sale
                    </p>
                  </div>
                </div>
                <Switch
                  checked={preferences.wishlistPriceDrop}
                  onCheckedChange={(checked) =>
                    updatePreference("wishlistPriceDrop", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Package className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Back in Stock</p>
                    <p className="text-sm text-gray-500">
                      Get notified when wishlist items are back in stock
                    </p>
                  </div>
                </div>
                <Switch
                  checked={preferences.wishlistBackInStock}
                  onCheckedChange={(checked) =>
                    updatePreference("wishlistBackInStock", checked)
                  }
                />
              </div>
            </div>
          </div>

          {/* Channels */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
            <h3 className="font-semibold">How would you like to be notified?</h3>

            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-gray-500">
                        Receive notifications via email
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={preferences.emailNotifications}
                    onCheckedChange={(checked) =>
                      updatePreference("emailNotifications", checked)
                    }
                  />
                </div>

                {preferences.emailNotifications && (
                  <div className="ml-13 pl-3 border-l-2 border-gray-100">
                    <Label className="text-sm text-gray-500">
                      Preferred Email (optional)
                    </Label>
                    <Input
                      type="email"
                      placeholder="Use account email"
                      value={preferences.preferredEmail || ""}
                      onChange={(e) =>
                        updatePreference("preferredEmail", e.target.value || null)
                      }
                      className="mt-1"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">WhatsApp</p>
                      <p className="text-sm text-gray-500">
                        Receive notifications via WhatsApp
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={preferences.whatsappNotifications}
                    onCheckedChange={(checked) =>
                      updatePreference("whatsappNotifications", checked)
                    }
                  />
                </div>

                {preferences.whatsappNotifications && (
                  <div className="ml-13 pl-3 border-l-2 border-gray-100">
                    <Label className="text-sm text-gray-500">
                      WhatsApp Number
                    </Label>
                    <Input
                      type="tel"
                      placeholder="+20 xxx xxx xxxx"
                      value={preferences.preferredPhone || ""}
                      onChange={(e) =>
                        updatePreference("preferredPhone", e.target.value || null)
                      }
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Save Button */}
          <Button onClick={handleSave} disabled={isSaving} className="w-full gap-2">
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Preferences
          </Button>
        </>
      )}
    </div>
  );
}
