import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/account/profile-form";

export default async function AccountPage() {
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id: session?.user?.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
    },
  });

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <div>
      <h2 className="font-heading text-2xl mb-6">Profile Settings</h2>
      <ProfileForm user={user} />
    </div>
  );
}
