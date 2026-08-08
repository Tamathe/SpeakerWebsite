import { useEffect } from "react";
import type { SeoMetadata } from "../types";

interface SeoProps {
  readonly metadata: SeoMetadata;
}

function setMeta(
  selector: string,
  attribute: "name" | "property",
  key: string,
  value: string,
) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = value;
}

export function Seo({ metadata }: SeoProps) {
  useEffect(() => {
    document.title = metadata.title;
    setMeta('meta[name="description"]', "name", "description", metadata.description);
    setMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      metadata.noindex ? "noindex, nofollow" : "index, follow",
    );
    setMeta('meta[property="og:title"]', "property", "og:title", metadata.title);
    setMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      metadata.description,
    );

    const origin = document.documentElement.dataset.siteOrigin || window.location.origin;
    const canonicalUrl = new URL(metadata.canonicalPath, origin).toString();
    const imageUrl = new URL(metadata.image || "/og.png", origin).toString();
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMeta(
      'meta[property="og:type"]',
      "property",
      "og:type",
      metadata.type === "article" ? "article" : "website",
    );
    setMeta('meta[property="og:image"]', "property", "og:image", imageUrl);
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", metadata.title);
    setMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      metadata.description,
    );
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;
  }, [metadata]);

  return null;
}
