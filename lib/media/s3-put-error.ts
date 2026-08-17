/**
 * Turns an S3 PUT error XML body into a short actionable message for the UI.
 */
export async function formatS3PutError(response: Response): Promise<string> {
  const text = await response.text().catch(() => "");
  const code = text.match(/<Code>([^<]+)<\/Code>/i)?.[1];
  const message = text.match(/<Message>([^<]+)<\/Message>/i)?.[1];

  if (code === "AccessDenied") {
    return "S3 AccessDenied: the IAM user needs s3:PutObject (and usually s3:GetObject) on arn:aws:s3:::YOUR_BUCKET/*.";
  }
  if (code === "SignatureDoesNotMatch" || code === "InvalidAccessKeyId") {
    return `S3 ${code}: check S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY and that the key is active.`;
  }
  if (code === "NoSuchBucket") {
    return "S3 NoSuchBucket: S3_BUCKET name is wrong or in another region.";
  }
  if (code) {
    return `S3 ${code}${message ? `: ${message}` : ""}`;
  }
  return `Could not upload photo to storage (HTTP ${response.status}). Check IAM PutObject permission and bucket CORS.`;
}
