"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  User,
  Package,
  MapPin,
  Heart,
  LogOut,
  Award,
  Gift,
  Bell,
} from "lucide-react";

const navigation = [
  { name: "Profile", href: "/account", icon: User },
  { name: "Orders", href: "/account/orders", icon: Package },
  { name: "Addresses", href: "/account/addresses", icon: MapPin },
  { name: "Points", href: "/account/points", icon: Award },
  { name: "Gift Cards", href: "/account/gift-cards", icon: Gift },
  { name: "Notifications", href: "/account/notifications", icon: Bell },
  { name: "Wishlist", href: "/wishlist", icon: Heart },
];

export const AccountNav: React.FC = () => {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {navigation.map((item) => {
        const isActive =
          item.href === "/account"
            ? pathname === "/account"
            : pathname?.startsWith(item.href);

        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-sm transition-colors rounded-lg",
              isActive
                ? "bg-black text-white"
                : "text-gray-600 hover:text-black hover:bg-gray-50"
            )}
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </Link>
        );
      })}

      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:text-black hover:bg-gray-50 transition-colors rounded-lg"
      >
        <LogOut className="w-5 h-5" />
        Sign Out
      </button>
    </nav>
  );
};
