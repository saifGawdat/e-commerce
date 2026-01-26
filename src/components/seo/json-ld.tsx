// JSON-LD structured data components for SEO

interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// Convenience components for common schemas
export function OrganizationJsonLd({
  data,
}: {
  data: Record<string, unknown>;
}) {
  return <JsonLd data={data} />;
}

export function ProductJsonLd({ data }: { data: Record<string, unknown> }) {
  return <JsonLd data={data} />;
}

export function BreadcrumbJsonLd({ data }: { data: Record<string, unknown> }) {
  return <JsonLd data={data} />;
}

export function WebsiteJsonLd({ data }: { data: Record<string, unknown> }) {
  return <JsonLd data={data} />;
}

export function LocalBusinessJsonLd({
  data,
}: {
  data: Record<string, unknown>;
}) {
  return <JsonLd data={data} />;
}

export function CollectionJsonLd({ data }: { data: Record<string, unknown> }) {
  return <JsonLd data={data} />;
}
