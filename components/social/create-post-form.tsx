"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Image, Plus, Tag, UserPlus, Video, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { compressImage } from "@/lib/media/compress";
import { formatS3PutError } from "@/lib/media/s3-put-error";

type Preview = { id: string; url: string };

/** Full-screen post composer with multi-photo support. */
export function CreatePostForm({
  orderId,
  profileName,
}: {
  orderId?: string;
  profileName: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const canShare = caption.trim().length > 0 || files.length > 0;

  function onFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (!selected.length) return;
    const combined = [...files, ...selected].slice(0, 10);
    setFiles(combined);
    setPreviews(
      combined.map((file, index) => ({
        id: `${file.name}-${index}`,
        url: URL.createObjectURL(file),
      })),
    );
    event.target.value = "";
  }

  async function uploadPhoto(file: File): Promise<string> {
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
      if (!put.ok) throw new Error(await formatS3PutError(put));
    }
    return data.assetId;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!canShare) return;
    setPending(true);
    setError("");
    try {
      const photoAssetIds: string[] = [];
      for (const file of files) {
        photoAssetIds.push(await uploadPhoto(file));
      }
      const response = await fetch("/api/v1/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          caption: caption.trim() || (files.length ? "New look" : ""),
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
    <form onSubmit={submit}>
      <header className="composer-header">
        <Link href="/feed" className="post-social__action" aria-label="Close">
          <X size={22} strokeWidth={1.8} aria-hidden />
        </Link>
        <span className="composer-header__title">New post</span>
        <button type="submit" className="composer-share" disabled={!canShare || pending}>
          {pending ? "Sharing…" : "Share"}
        </button>
      </header>

      <button
        type="button"
        className="composer-dropzone"
        onClick={() => fileRef.current?.click()}
      >
        <span className="composer-dropzone__plus" aria-hidden>
          <Plus size={22} strokeWidth={2} />
        </span>
        <strong>Add photos</strong>
        <span className="muted" style={{ fontSize: "0.8125rem" }}>
          Library or camera · up to 10 photos
        </span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={onFilesSelected}
      />

      {previews.length > 0 ? (
        <div className="composer-previews">
          {previews.map((preview) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={preview.id} src={preview.url} alt="" className="composer-preview" />
          ))}
        </div>
      ) : null}

      <div className="composer-caption">
        <Avatar name={profileName} size={40} />
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a caption… try @name or #fashion"
          maxLength={2000}
          rows={3}
        />
      </div>

      {orderId ? <p className="muted">Sharing from completed order.</p> : null}
      {error ? <p role="alert">{error}</p> : null}

      <div className="composer-toolbar">
        <div className="composer-toolbar__icons">
          <button type="button" onClick={() => fileRef.current?.click()} aria-label="Photos">
            <Image size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <Video size={20} strokeWidth={1.8} aria-hidden />
          <Tag size={20} strokeWidth={1.8} aria-hidden />
          <UserPlus size={20} strokeWidth={1.8} aria-hidden />
        </div>
        <span className="meta">{caption.length}/2000</span>
      </div>
    </form>
  );
}
