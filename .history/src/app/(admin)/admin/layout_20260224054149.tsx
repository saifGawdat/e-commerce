"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { NextIntlClientProvider } from "next-intl";
import { cn } from "@/lib/utils";
import enMessages from "@/i18n/messages/en.json";
import {
  LayoutDashboard,
  Package,
  Layers,
  FolderOpen,
  ShoppingCart,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  MessageSquare,
  Mail,
  Search,
  BarChart3,
  ShoppingBag,
  Store,
  Ticket,
  Star,
  Instagram,
  Zap,
  FileText,
  Award,
  Gift,
  Bell,
  ImageIcon,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Categories", href: "/admin/categories", icon: FolderOpen },
  { name: "Collections", href: "/admin/collections", icon: Layers },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Flash Sales", href: "/admin/flash-sales", icon: Zap },
  { name: "Blog", href: "/admin/blog/posts", icon: FileText },
  { name: "Coupons", href: "/admin/coupons", icon: Ticket },
  { name: "Loyalty", href: "/admin/loyalty", icon: Award },
  { name: "Gift Cards", href: "/admin/gift-cards", icon: Gift },
  { name: "Notifications", href: "/admin/notifications", icon: Bell },
  { name: "Reviews", href: "/admin/reviews", icon: Star },
  { name: "Customers", href: "/admin/customers", icon: Users },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Abandoned Carts", href: "/admin/abandoned-carts", icon: ShoppingBag },
  { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  { name: "Newsletter", href: "/admin/newsletter", icon: Mail },
  { name: "Media Library", href: "/admin/media", icon: ImageIcon },
  { name: "Instagram Feed", href: "/admin/instagram", icon: Instagram },
  { name: "SEO", href: "/admin/seo", icon: Search },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  // Skip layout for login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <NextIntlClientProvider messages={enMessages} locale="en">
      <div lang="en" dir="ltr" className="min-h-screen bg-gray-50">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            "fixed top-0 left-0 z-50 h-full w-64 bg-black text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {/* Logo */}
          <div className="h-16 flex-shrink-0 flex items-center justify-between px-6 border-b border-white/10">
            <Link href="/admin" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="Femlura"
                width={100}
                height={97}
                className="h-8 w-auto brightness-0 invert"
              />
              <span className="text-sm text-white/60">Admin</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/60 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation - Scrollable */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-dark">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin" && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 text-sm transition-colors rounded-lg",
                    isActive
                      ? "bg-gold text-white"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Bottom section */}
          <div className="flex-shrink-0 p-4 border-t border-white/10 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            >
              <Store className="w-5 h-5" />
              Back to Store
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="lg:pl-64">
          {/* Top bar */}
          <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:text-black"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="lg:hidden" />
            <div className="hidden lg:block">
              <h1 className="text-lg font-medium">
                {navigation.find(
                  (item) =>
                    pathname === item.href ||
                    (item.href !== "/admin" && pathname?.startsWith(item.href))
                )?.name || "Dashboard"}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {session?.user?.name || session?.user?.email || "Admin"}
              </span>
            </div>
          </header>

          {/* Page content */}
          <main className="p-6">{children}</main>
        </div>
      </div>
    </NextIntlClientProvider>
  );
}
