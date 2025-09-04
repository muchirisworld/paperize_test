export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
}

export type FolderEntity = {
  id: string;
  name: string;
  userId: string;
  children: FolderEntity[] | [];
  files: FileEntity[] | [];
  createdAt: string;
  updatedAt: string;
}

export type FileEntity = {
  id: string;
  fileName: string;
  size: number;
  type: string;
  key: string;
  url?: string;
  folderId: string;
  createdAt: string;
}
