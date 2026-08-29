/**
 * Client helper: asks the server to verify a completed upload (size/type)
 * before the asset is attached. Server rejects and cleans up violations.
 */
export async function confirmUpload(assetId: string): Promise<void> {
  const response = await fetch(`/api/v1/media/${assetId}/verify`, { method: "POST" });
  const data = (await response.json()) as { error?: { message: string } };
  if (!response.ok) {
    throw new Error(data.error?.message ?? "Upload verification failed.");
  }
}
