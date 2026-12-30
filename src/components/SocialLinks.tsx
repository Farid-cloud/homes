import { site } from "../config/site";
import { BrandIcon } from "./BrandIcon";

export function SocialLinks({ labels = false }: { labels?: boolean }) {
  return (
    <ul className={labels ? "social social-labels" : "social"}>
      {(["instagram", "tiktok"] as const).map((name) => (
        <li key={name}>
          <a href={site[name].url} target="_blank" rel="noopener" aria-label={labels ? undefined : name === "instagram" ? "Instagram" : "TikTok"}>
            <BrandIcon name={name} />
            {labels && (name === "instagram" ? "Instagram" : "TikTok")}
          </a>
        </li>
      ))}
    </ul>
  );
}
