"use client";

import { useState } from "react";
import { compressImage } from "@/lib/media/compress";
import { confirmUpload } from "@/lib/media/confirm-upload";
import { formatS3PutError } from "@/lib/media/s3-put-error";

type Photo = {
  id: string;
  storageKey: string;
  contentType: string;
  url?: string | null;
};

/**
 * Attaches order photos via signed-upload descriptors and optional local asset ids.
 * Works in mock media mode by registering asset rows without a remote PUT.
 */
export function OrderPhotos({
  orderId,
  photos = [],
  onAssetsChange,
}: {
  orderId?: string;
  photos?: Photo[];
  onAssetsChange?: (assetIds: string[]) => void;
}) {
  const [message, setMessage] = useState("");
  const [assetIds, setAssetIds] = useState<string[]>(photos.map((photo) => photo.id));
  const [pending, setPending] = useState(false);

  async function select(file: File | undefined) {
    if (!file) return;
    setPending(true);
    setMessage("");
    try {
      const compressed = await compressImage(file);
      const response = await fetch("/api/v1/media/upload-url", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ contentType: "image/jpeg", purpose: "order" }),
      });
      const data = (await response.json()) as {
        assetId?: string;
        uploadUrl?: string | null;
        contentType?: string;
        mock?: boolean;
        maxBytes?: number;
        error?: { message: string };
      };
      if (!response.ok || !data.assetId) {
        throw new Error(data.error?.message ?? "Upload unavailable.");
      }
      if (data.maxBytes && compressed.size > data.maxBytes) {
        throw new Error("Image is too large after compression. Try a smaller photo.");
      }
      if (data.uploadUrl) {
        const put = await fetch(data.uploadUrl, {
          method: "PUT",
          headers: { "content-type": data.contentType ?? "image/jpeg" },
          body: compressed,
        });
        if (!put.ok) {
          throw new Error(await formatS3PutError(put));
        }
      }
      await confirmUpload(data.assetId);
      const next = [...assetIds, data.assetId];
      setAssetIds(next);
      onAssetsChange?.(next);
      if (orderId) {
        const attach = await fetch(`/api/v1/orders/${orderId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ photoAssetIds: [data.assetId] }),
        });
        if (!attach.ok) {
          const attachData = (await attach.json()) as { error?: { message: string } };
          throw new Error(attachData.error?.message ?? "Could not attach photo.");
        }
      }
      setMessage(
        data.mock
          ? "Photo registered (storage adapter not configured)."
          : "Photo uploaded.",
      );
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Upload unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card stack">
      <h2 className="subtitle">Order photos</h2>
      {photos.length > 0 ? (
        <ul className="photo-grid" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {photos.map((photo) => (
            <li key={photo.id}>
              {photo.url ? (
                // Presigned URLs change frequently; native img avoids next/image remote config churn.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.url}
                  alt="Order attachment"
                  style={{
                    width: "100%",
                    maxHeight: "16rem",
                    objectFit: "cover",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border)",
                  }}
                />
              ) : (
                <p className="muted">Photo registered (preview unavailable in mock storage).</p>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <label className="field">
        Add photo
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={pending}
          onChange={(event) => select(event.target.files?.[0])}
        />
      </label>
      {assetIds.length > 0 && !orderId ? (
        <p className="muted">{assetIds.length} photo(s) ready to attach on create.</p>
      ) : null}
      {message ? <p className="muted">{message}</p> : null}
    </section>
  );
}
