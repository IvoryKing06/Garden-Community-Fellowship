import { ArrowUpRight } from "lucide-react";
import { branding, connections } from "./content";

export function OfficialBanner() {
  return (
    <section className="container official-banner" aria-label="Church branding">
      {branding.banner ? (
        <img
          src={branding.banner.src}
          alt={branding.banner.alt}
          width={branding.banner.width}
          height={branding.banner.height}
          fetchPriority="high"
        />
      ) : (
        <div className="banner-pending">
          <span className="eyebrow">Garden Community Fellowship</span>
          <p>Church logo awaiting file import.</p>
        </div>
      )}
    </section>
  );
}

export function ConnectionLinks() {
  return (
    <ul className="connection-list">
      {connections.map((c) => (
        <li key={c.id}>
          {c.status === "verified" && c.url ? (
            <a
              href={c.url}
              {...(c.url.startsWith("https:")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {c.name} <ArrowUpRight size={16} />
              {c.url.startsWith("https:") && (
                <span className="sr-only"> (opens in new tab)</span>
              )}
            </a>
          ) : (
            <div>
              <span>{c.name}</span>
              <span className="status">Link pending</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
