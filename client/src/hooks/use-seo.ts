import { useEffect } from "react";

const SITE_NAME = "Fanan | فنان";
const DEFAULT_DESCRIPTION = "Fanan is the art commission platform connecting artists and collectors in the Arab world. Discover portfolios, commission custom artwork, and manage creative projects.";
const DEFAULT_IMAGE = "/favicon.png";
const SITE_URL = typeof window !== "undefined" ? window.location.origin : "https://fanan.replit.app";

function setMeta(name: string, content: string, property = false) {
  const attr = property ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setJsonLd(id: string, data: object) {
  let el = document.querySelector(`script[data-jsonld="${id}"]`) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.setAttribute("type", "application/ld+json");
    el.setAttribute("data-jsonld", id);
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function removeJsonLd(id: string) {
  document.querySelector(`script[data-jsonld="${id}"]`)?.remove();
}

interface SEOOptions {
  title: string;
  description?: string;
  ogImage?: string;
  ogType?: string;
  jsonLd?: object;
  jsonLdId?: string;
}

export function useSEO({ title, description, ogImage, ogType = "website", jsonLd, jsonLdId = "page" }: SEOOptions) {
  useEffect(() => {
    const fullTitle = `${title} — ${SITE_NAME}`;
    const desc = description || DEFAULT_DESCRIPTION;
    const image = ogImage || DEFAULT_IMAGE;
    const url = typeof window !== "undefined" ? window.location.href : SITE_URL;

    document.title = fullTitle;

    setMeta("description", desc);
    setMeta("robots", "index, follow");

    setMeta("og:title", fullTitle, true);
    setMeta("og:description", desc, true);
    setMeta("og:url", url, true);
    setMeta("og:image", image.startsWith("http") ? image : `${SITE_URL}${image}`, true);
    setMeta("og:type", ogType, true);
    setMeta("og:site_name", SITE_NAME, true);

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", desc);
    setMeta("twitter:image", image.startsWith("http") ? image : `${SITE_URL}${image}`);

    if (jsonLd) {
      setJsonLd(jsonLdId, jsonLd);
    }

    return () => {
      document.title = SITE_NAME;
      if (jsonLd) removeJsonLd(jsonLdId);
    };
  }, [title, description, ogImage, ogType, jsonLd, jsonLdId]);
}
