import { CollectionForm } from "../collection-form";

export default function NewCollectionPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Add New Collection</h1>
        <p className="text-gray-500 mt-1">
          Create a curated collection to showcase products.
        </p>
      </div>

      <CollectionForm />
    </div>
  );
}
