import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddressList } from "@/components/account/address-list";

export default async function AddressesPage() {
  const session = await auth();

  const addresses = await prisma.address.findMany({
    where: { userId: session?.user?.id },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });

  return (
    <div>
      <h2 className="font-heading text-2xl mb-6">My Addresses</h2>
      <AddressList addresses={addresses} />
    </div>
  );
}
