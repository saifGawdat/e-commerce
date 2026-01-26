import type { Metadata } from "next";

// Prevent all admin pages from being indexed
export const metadata: Metadata = {
  title: {
    default: "Admin | Femlura",
    template: "%s | Femlura Admin",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
