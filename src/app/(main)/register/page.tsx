import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
  title: "Create Account",
  description: "Create your Femlura account to enjoy personalized shopping, track orders, and more.",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl mb-2">Create Account</h1>
          <p className="text-gray-600">Join Femlura for exclusive benefits</p>
        </div>

        <div className="bg-white p-8 border border-gray-100">
          <Suspense fallback={<div>Loading...</div>}>
            <AuthForm mode="register" />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
