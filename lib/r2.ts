import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";

const EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var: ${name}`);
  return value;
}

function getR2Client() {
  const accountId = requireEnv("CLOUDFLARE_ACCOUNT_ID");
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requireEnv("CLOUDFLARE_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("CLOUDFLARE_SECRET_ACCESS_KEY"),
    },
  });
}

export async function uploadImageToR2(
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const bucket = requireEnv("CLOUDFLARE_BUCKET_NAME");
  const publicUrl = requireEnv("CLOUDFLARE_PUBLIC_URL").replace(/\/$/, "");
  const ext = EXT_BY_MIME[contentType] ?? "bin";
  const key = `buddy-script/posts/${randomUUID()}.${ext}`;

  await getR2Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  );

  return `${publicUrl}/${key}`;
}
