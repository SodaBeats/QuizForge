import { S3Client } from '@aws-sdk/client-s3';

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

export const B2_BUCKET = requireEnv('FILESTRG_BUCKET_NAME');
