import Link from "next/link";
import { Facebook, Instagram } from "lucide-react";
import type { ReactNode } from "react";
import {
  footerQuickLinks,
  footerResourceLinks,
  site,
  socialLinks,
} from "@/lib/marketing/content";
import type { SocialLink } from "@/lib/marketing/types";

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20 11.5A8.5 8.5 0 1 1 8.8 19.1L4 20.5l1.5-4.6A8.5 8.5 0 0 1 20 11.5Zm-2.1 4.2c-.3.8-1.7 1.5-2.4 1.5-.6 0-1.4.3-4.6-1.4-2.6-1.4-4.2-4-4.4-4.2-.2-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.1 0 .3-.1.4l-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.3 2.5 1.5.3.1.5.1.7-.1l.8-1c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.4 0 .2 0 1.2-.3 2Z" />
    </svg>
  );
}

function SocialGlyph({ network }: { network: SocialLink["network"] }) {
  if (network === "instagram") {
    return <Instagram size={18} />;
  }
  if (network === "facebook") {
    return <Facebook size={18} />;
  }
  return <WhatsAppIcon />;
}

function SocialItem({ link }: { link: SocialLink }) {
  const inner: ReactNode = <SocialGlyph network={link.network} />;
  if (link.href) {
    return (
      <a href={link.href} aria-label={link.label}>
        {inner}
      </a>
    );
  }
  return (
    <span className="mkt-social__pending" role="img" aria-label={link.label} title={link.label}>
      {inner}
    </span>
  );
}

/** Dark marketing footer with brand, links, contact, and social placeholders. */
export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mkt-footer">
      <div className="mkt-wrap">
        <div className="mkt-footer__grid">
          <div>
            <p className="mkt-logo mkt-logo--on-dark">
              {site.wordmarkLead}
              <span>{site.wordmarkAccent}</span>
            </p>
            <p>{site.tagline}</p>
          </div>
          <div>
            <h2>Quick Links</h2>
            <ul>
              {footerQuickLinks().map((item) => (
                <li key={item.id}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Resources</h2>
            <ul>
              {footerResourceLinks().map((item) => (
                <li key={item.id}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <p>
              <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
              <br />
              <a href="tel:+919994164140">{site.supportPhone}</a>
            </p>
            <div className="mkt-social">
              {socialLinks.map((link) => (
                <SocialItem key={link.network} link={link} />
              ))}
            </div>
          </div>
        </div>
        <div className="mkt-legal">
          <span>
            © {year} {site.brandName}. All rights reserved.
          </span>
          <span>
            <Link href="/privacy">Privacy Policy</Link>
            {" · "}
            <Link href="/terms">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
