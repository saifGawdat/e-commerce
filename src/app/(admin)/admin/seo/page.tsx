export const dynamic = "force-dynamic";

import { getAllPageSeo } from "@/lib/get-page-seo";
import { PageSeoList } from "./page-seo-list";

export default async function SeoPage() {
  const pageSeoList = await getAllPageSeo();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-heading">SEO Management</h1>
        <p className="text-gray-500 mt-1">
          Customize SEO metadata for each page to improve search engine visibility
        </p>
      </div>

      <PageSeoList initialData={pageSeoList} />
    </div>
  );
}
