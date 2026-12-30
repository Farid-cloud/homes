import { site } from "../config/site";
import { Link } from "../lib/router";
import { useSeo } from "../lib/seo";

export function NotFound() {
  useSeo(`Page not found | ${site.name}`, site.tagline, { page: "home" });
  return (
    <section className="wrap empty">
      <h1>This page is not here</h1>
      <p>The home may have been removed from the catalog, or the link is out of date.</p>
      <Link className="btn btn-main" to={{ page: "properties" }}>Browse Properties</Link>
    </section>
  );
}
