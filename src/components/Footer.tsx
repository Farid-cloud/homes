import { site } from "../config/site";
import { Link } from "../lib/router";
import { NAV } from "./Header";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p>{site.tagline}.</p>
        </div>
        <nav aria-label="Footer">
          <ul>{NAV.map(({ label, to }) => <li key={label}><Link to={to}>{label}</Link></li>)}</ul>
        </nav>
        <address>
          <a href={`tel:+${site.whatsapp}`}>{site.phoneDisplay}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span>{site.address}</span>
          <span>{site.hours}</span>
          <SocialLinks />
        </address>
      </div>
      <p className="wrap footer-note">Sample listings, images and contact details, shown for preview.</p>
    </footer>
  );
}
