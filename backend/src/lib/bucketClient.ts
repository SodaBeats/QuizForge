import {
  S3Client,
  S3ServiceException,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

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

export const getCommand = ({
  Bucket,
  Key,
}: {
  Bucket: string;
  Key: string;
}): GetObjectCommand => {
  return new GetObjectCommand({
    Bucket: Bucket,
    Key: Key,
  });
};

export const delCommand = ({
  Bucket,
  Key,
}: {
  Bucket: string;
  Key: string;
}) => {
  return new DeleteObjectCommand({
    Bucket: Bucket,
    Key: Key,
  });
};
