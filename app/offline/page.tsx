import { OfflineNotice } from "@/components/sync/offline-notice";

/** Service-worker fallback page when the network is unavailable. */
export default function OfflinePage() {
  return (
    <main className="shell-auth stack enter" style={{ justifyContent: "center" }}>
      <p className="wordmark" style={{ fontSize: "clamp(1.75rem, 6vw, 2.25rem)" }}>
        Fashionista
      </p>
      <hr className="stitch-rule" aria-hidden />
      <h1 className="title">You are offline</h1>
      <p className="muted">
        Fashionista can still show recently opened customers and orders. Changes you make will sync
        when you reconnect.
      </p>
      <OfflineNotice />
    </main>
  );
}
