import { useEffect } from "react";
import { site } from "../config/site";
import { hrefFor, usesPaths, type Route } from "./router";

function meta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.append(el);
  }
  el.content = content;
}

/** Keeps the title, description and canonical link in step with the page being shown. */
export function useSeo(title: string, description: string, route: Route) {
  const path = hrefFor(route);
  useEffect(() => {
    document.title = title;
    meta("name", "description", description);
    meta("property", "og:title", title);
    meta("property", "og:description", description);
    if (usesPaths && site.url) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.append(link);
      }
      link.href = site.url + path;
    }
  }, [title, description, path]);
}
