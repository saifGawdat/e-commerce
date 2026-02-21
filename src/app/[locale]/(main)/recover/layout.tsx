import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recover Your Cart",
  description: "Recover your saved shopping cart items at Femlura.",
  robots: { index: false, follow: false },
};

export default function RecoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
