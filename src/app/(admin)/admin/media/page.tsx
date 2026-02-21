import { MediaLibrary } from "./media-library";

export default function MediaPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Media Library</h1>
        <p className="text-gray-500 mt-1">
          Upload and manage images used across the site
        </p>
      </div>

      <MediaLibrary />
    </div>
  );
}
