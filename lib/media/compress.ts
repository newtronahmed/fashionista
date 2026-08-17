/** Compresses an image file client-side before upload, returning a JPEG blob. */
export async function compressImage(
  file: File,
  options: { maxWidth?: number; quality?: number } = {},
): Promise<Blob> {
  const maxWidth = options.maxWidth ?? 1600;
  const quality = options.quality ?? 0.82;
  if (typeof createImageBitmap !== "function") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Image compression failed."))),
      "image/jpeg",
      quality,
    );
  });
}
