export interface UploadedFileInterface {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  fileHash: string;
  fileSize: number;
  storageKey: string;
}
