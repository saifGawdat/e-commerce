"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BoxedInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6, "Password must be at least 6 characters"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

interface ProfileFormProps {
  user: {
    id: string;
    email: string;
    name: string | null;
    phone: string | null;
  };
}

export const ProfileForm: React.FC<ProfileFormProps> = ({ user }) => {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [isChangingPassword, setIsChangingPassword] = React.useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name || "",
      email: user.email,
      phone: user.phone || "",
    },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    setIsUpdating(true);

    try {
      const response = await fetch("/api/customer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        toast.error(result.error || "Failed to update profile");
        return;
      }

      toast.success("Profile updated successfully");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsUpdating(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    setIsChangingPassword(true);

    try {
      const response = await fetch("/api/customer/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        toast.error(result.error || "Failed to change password");
        return;
      }

      toast.success("Password changed successfully");
      passwordForm.reset();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Profile Information */}
      <div>
        <h3 className="text-lg font-medium mb-4">Personal Information</h3>
        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
          <BoxedInput
            label="Full Name"
            error={profileForm.formState.errors.name?.message}
            {...profileForm.register("name")}
          />

          <BoxedInput
            label="Email"
            type="email"
            error={profileForm.formState.errors.email?.message}
            {...profileForm.register("email")}
          />

          <BoxedInput
            label="Phone"
            type="tel"
            placeholder="+20 xxx xxx xxxx"
            error={profileForm.formState.errors.phone?.message}
            {...profileForm.register("phone")}
          />

          <Button type="submit" isLoading={isUpdating}>
            Update Profile
          </Button>
        </form>
      </div>

      {/* Change Password */}
      <div className="border-t border-gray-100 pt-8">
        <h3 className="text-lg font-medium mb-4">Change Password</h3>
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
          <BoxedInput
            label="Current Password"
            type="password"
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register("currentPassword")}
          />

          <BoxedInput
            label="New Password"
            type="password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register("newPassword")}
          />

          <BoxedInput
            label="Confirm New Password"
            type="password"
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register("confirmPassword")}
          />

          <Button type="submit" isLoading={isChangingPassword}>
            Change Password
          </Button>
        </form>
      </div>
    </div>
  );
};
