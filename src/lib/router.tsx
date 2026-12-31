import { createContext, useCallback, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type ReactNode } from "react";

export type Route =
  | { page: "home" | "properties" | "daily-rentals" | "monthly-rentals" | "about" | "contact" | "admin" | "not-found" }
  | { page: "property"; slug: string };

const PAGES = ["home", "properties", "daily-rentals", "monthly-rentals", "about", "contact", "admin"] as const;
/** "path" gives real addresses for search engines; "hash" runs from any folder without a server. */
export const usesPaths = import.meta.env.VITE_ROUTER !== "hash";

export function hrefFor(route: Route): string {
  if (usesPaths) {
    if (route.page === "home") return "/";
    if (route.page === "property") return `/properties/${route.slug}`;
    return `/${route.page}`;
  }
  return route.page === "property" ? `#home-${route.slug}` : `#${route.page}`;
}

function currentRoute(): Route {
  if (!usesPaths) {
    const hash = window.location.hash.slice(1);
    if (!hash) return { page: import.meta.env.MODE === "preview" ? "admin" : "home" };
    if (hash.startsWith("home-")) return { page: "property", slug: hash.slice(5) };
    const page = PAGES.find((p) => p === hash);
    return { page: page ?? "not-found" };
  }
  const parts = window.location.pathname.split("/").filter(Boolean);
  if (parts.length === 0) return { page: "home" };
  if (parts[0] === "properties" && parts[1]) return { page: "property", slug: parts[1] };
  const page = parts.length === 1 ? PAGES.find((p) => p === parts[0]) : undefined;
  return { page: page ?? "not-found" };
}

interface RouterValue {
  route: Route;
  navigate: (to: Route) => void;
}
const RouterContext = createContext<RouterValue | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const event = usesPaths ? "popstate" : "hashchange";
    const update = () => setRoute(currentRoute());
    window.addEventListener(event, update);
    return () => window.removeEventListener(event, update);
  }, []);

  const navigate = useCallback((to: Route) => {
    if (usesPaths) {
      window.history.pushState(null, "", hrefFor(to));
      setRoute(to);
    } else {
      window.location.hash = hrefFor(to);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouterContext value={value}>{children}</RouterContext>;
}

export function useRouter() {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used inside RouterProvider");
  return value;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: Route };

export function Link({ to, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  return (
    <a
      {...rest}
      href={hrefFor(to)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
    />
  );
}
