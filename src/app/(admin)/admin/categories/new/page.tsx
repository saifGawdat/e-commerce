import { CategoryForm } from "../category-form";

export default function NewCategoryPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Add New Category</h1>
        <p className="text-gray-500 mt-1">
          Create a new category to organize your products.
        </p>
      </div>

      <CategoryForm />
    </div>
  );
}
