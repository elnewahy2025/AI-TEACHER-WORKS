export type DriveUploadInput = {
  name: string;
  mimeType: string;
  parentId?: string;
  body: Buffer | string;
};

export type DriveFile = {
  id: string;
  name: string;
  mimeType?: string;
  parents?: string[];
};

export type DriveQuota = {
  limit?: number;
  usage?: number;
};

export interface DriveStorage {
  upload(input: DriveUploadInput): Promise<DriveFile>;
  download(fileId: string): Promise<Buffer>;
  list(parentId: string): Promise<DriveFile[]>;
  checkQuota(): Promise<DriveQuota>;
}
