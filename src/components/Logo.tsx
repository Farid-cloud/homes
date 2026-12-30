import { site } from "../config/site";

/** The arch is an eyvan, the open arched porch the brand is named after. */
export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 26 30" width="24" height="28" aria-hidden="true">
        <path d="M0 30V13a13 13 0 0 1 26 0v17h-7V13.4a6 6 0 0 0-12 0V30z" fill="currentColor" />
      </svg>
      {site.name}
    </span>
  );
}
