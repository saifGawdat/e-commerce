import { auth } from "@/lib/auth";
import { AccountNav } from "@/components/account/account-nav";

export const metadata = {
  title: "My Account",
  description: "Manage your Femlura account, orders, addresses, and profile.",
  robots: { index: false, follow: false },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen py-20">
      <div className="container-luxury">
        <div className="mb-8">
          <h1 className="font-heading text-3xl mb-2">My Account</h1>
          <p className="text-gray-600">
            Welcome back, {session?.user?.name || session?.user?.email}
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-100 p-4 sticky top-24">
              <AccountNav />
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-gray-100 p-6 lg:p-8">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
