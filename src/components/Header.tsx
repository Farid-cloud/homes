import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useRouter, type Route } from "../lib/router";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export const NAV: { label: string; to: Route }[] = [
  { label: "Home", to: { page: "home" } },
  { label: "Properties", to: { page: "properties" } },
  { label: "Daily Rentals", to: { page: "daily-rentals" } },
  { label: "Monthly Rentals", to: { page: "monthly-rentals" } },
  { label: "About Us", to: { page: "about" } },
  { label: "Contact", to: { page: "contact" } },
];

export function Header() {
  const { route } = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={open ? "header is-open" : "header"}>
      <div className="wrap header-row">
        <Link to={{ page: "home" }} aria-label="Eyvan, home page"><Logo /></Link>
        <button id="menu-button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
          <span className="sr">{open ? "Close menu" : "Open menu"}</span>
        </button>
        <nav id="site-nav" aria-label="Main">
          <ul>
            {NAV.map(({ label, to }) => (
              <li key={label}>
                <Link to={to} onClick={() => setOpen(false)} aria-current={route.page === to.page ? "page" : undefined}>{label}</Link>
              </li>
            ))}
          </ul>
          <SocialLinks />
        </nav>
      </div>
    </header>
  );
}
