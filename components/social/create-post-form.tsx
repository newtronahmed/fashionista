"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/media/compress";
import { confirmUpload } from "@/lib/media/confirm-upload";
import { formatS3PutError } from "@/lib/media/s3-put-error";

/** Creates a social post, optionally attributed to a completed order. */
export function CreatePostForm({ orderId }: { orderId?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const photoAssetIds: string[] = [];
      const file = (form.get("photo") as File | null) ?? null;
      if (file && file.size > 0) {
        const compressed = await compressImage(file);
        const upload = await fetch("/api/v1/media/upload-url", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ contentType: "image/jpeg", purpose: "post" }),
        });
        const data = (await upload.json()) as {
          assetId?: string;
          uploadUrl?: string | null;
          contentType?: string;
          mock?: boolean;
          maxBytes?: number;
          error?: { message: string };
        };
        if (!upload.ok || !data.assetId) {
          throw new Error(data.error?.message ?? "Photo upload unavailable.");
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
        photoAssetIds.push(data.assetId);
      }
      const response = await fetch("/api/v1/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          caption: form.get("caption"),
          photoAssetIds,
          createdFromOrderId: orderId ?? null,
        }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not create post.");
      router.push("/feed");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create post.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <label className="field">
        Caption
        <textarea name="caption" required minLength={1} maxLength={2000} />
      </label>
      <label className="field">
        Photo
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>
      {orderId && <p className="muted">Sharing from completed order.</p>}
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Posting…" : "Publish"}
      </Button>
    </form>
  );
}
