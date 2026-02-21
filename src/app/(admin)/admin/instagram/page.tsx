export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { InstagramManager } from "./instagram-manager";

async function getInstagramData() {
  const [settings, images] = await Promise.all([
    prisma.settings.findFirst({
      select: {
        id: true,
        instagramFeedEnabled: true,
        instagramHandle: true,
        instagramUrl: true,
      },
    }),
    prisma.instagramImage.findMany({
      orderBy: { order: "asc" },
    }),
  ]);

  return {
    settings: {
      id: settings?.id || "",
      enabled: settings?.instagramFeedEnabled ?? true,
      handle: settings?.instagramHandle ?? "@femlura",
      url: settings?.instagramUrl ?? "",
    },
    images,
  };
}

export default async function InstagramPage() {
  const data = await getInstagramData();

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Instagram Feed</h1>
        <p className="text-gray-500 mt-1">
          Manage the "Follow Our Journey" section on the homepage.
        </p>
      </div>

      <InstagramManager initialData={data} />
    </div>
  );
}
