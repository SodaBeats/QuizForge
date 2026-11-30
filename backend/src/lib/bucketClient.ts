import { S3Client, S3ServiceException } from '@aws-sdk/client-s3';

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export const b2 = new S3Client({
  region: requireEnv('FILESTRG_REGION'),
  endpoint: requireEnv('FILESTRG_ENDPOINT'),
  credentials: {
    accessKeyId: requireEnv('FILESTRG_KEY_ID'),
    secretAccessKey: requireEnv('FILESTRG_APPLICATION_KEY'),
  },
});

export const BUCKET_NAME = requireEnv('FILESTRG_BUCKET_NAME');

export function isSdkServiceError(e: unknown): e is S3ServiceException {
  return !!(e as S3ServiceException)?.$metadata;
}
