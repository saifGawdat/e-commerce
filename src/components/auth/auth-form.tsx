"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { BoxedInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

interface AuthFormProps {
  mode: "login" | "register";
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";
  const [isLoading, setIsLoading] = React.useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const form = mode === "login" ? loginForm : registerForm;

  const onLoginSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid email or password");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onRegisterSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          name: data.name,
          phone: data.phone,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || "Registration failed");
        return;
      }

      // Auto login after registration
      const signInResult = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (signInResult?.error) {
        toast.success("Account created! Please sign in.");
        router.push("/login");
        return;
      }

      toast.success("Welcome to Femlura!");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (mode === "login") {
    return (
      <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
        <BoxedInput
          label="Email"
          type="email"
          placeholder="your@email.com"
          error={loginForm.formState.errors.email?.message}
          {...loginForm.register("email")}
        />

        <BoxedInput
          label="Password"
          type="password"
          placeholder="Enter your password"
          error={loginForm.formState.errors.password?.message}
          {...loginForm.register("password")}
        />

        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Sign In
        </Button>

        <p className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link href="/register" className="text-gold hover:underline">
            Create one
          </Link>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-6">
      <BoxedInput
        label="Full Name"
        placeholder="Your full name"
        error={registerForm.formState.errors.name?.message}
        {...registerForm.register("name")}
      />

      <BoxedInput
        label="Email"
        type="email"
        placeholder="your@email.com"
        error={registerForm.formState.errors.email?.message}
        {...registerForm.register("email")}
      />

      <BoxedInput
        label="Phone (optional)"
        type="tel"
        placeholder="+20 xxx xxx xxxx"
        error={registerForm.formState.errors.phone?.message}
        {...registerForm.register("phone")}
      />

      <BoxedInput
        label="Password"
        type="password"
        placeholder="Create a password"
        error={registerForm.formState.errors.password?.message}
        {...registerForm.register("password")}
      />

      <BoxedInput
        label="Confirm Password"
        type="password"
        placeholder="Confirm your password"
        error={registerForm.formState.errors.confirmPassword?.message}
        {...registerForm.register("confirmPassword")}
      />

      <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
        Create Account
      </Button>

      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="text-gold hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
};
