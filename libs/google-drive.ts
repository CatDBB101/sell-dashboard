import axios from "axios";
import CommonJSModulePlugin from "next/dist/build/babel/plugins/commonjs";

const DRIVE_API = "https://www.googleapis.com/drive/v3/files";

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
}

interface DriveListResponse {
  files?: DriveFile[];
}

export interface CreateFolderResponse {
  id: string;
  name: string;
  mimeType: string;
}

// NOTE: create base folder (default name "sell-dashboard")
export async function createBaseFolder(
  accessToken: string,
  baseFolderName: string = "sell-dashboard",
): Promise<CreateFolderResponse> {
  try {
    const { data } = await axios.post<CreateFolderResponse>(
      DRIVE_API,
      { name: baseFolderName, mimeType: "application/vnd.google-apps.folder" },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `สร้างโฟลเดอร์ไม่สำเร็จ: ${JSON.stringify(error.response?.data || error.message)}`,
      );
    }
    throw error;
  }
}

// NOTE: find base folder id (from folder default name "sell-dashboard")
export async function findBaseFolderId(
  accessToken: string,
  baseFolderName: string = "sell-dashboard",
): Promise<string> {
  const q = `name = '${baseFolderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;

  try {
    const { data } = await axios.get<DriveListResponse>(DRIVE_API, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Cache-Control": "no-store",
      },
      params: {
        q,
        fields: "files(id, name)",
      },
    });
    return data.files?.[0]?.id!;
  } catch (error) {
    const createBaseFolderResult = await createBaseFolder(
      accessToken,
      (baseFolderName = baseFolderName),
    );

    console.log(createBaseFolderResult);

    return createBaseFolderResult.id;
  }
}

// NOTE: search file in base folder
export async function searchFileInFolder(
  accessToken: string,
  fileName: string = "",
  baseFolder: string = "sell-dashboard",
): Promise<DriveFile[]> {
  const folderId = await findBaseFolderId(accessToken, baseFolder);
  if (!folderId) {
    return [];
  }

  const safeFile = fileName.trim().replace(/'/g, "\\'");
  const q = safeFile
    ? `'${folderId}' in parents and name = '${safeFile}' and trashed = false`
    : `'${folderId}' in parents and trashed = false`;

  try {
    const { data } = await axios.get<DriveListResponse>(DRIVE_API, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Cache-Control": "no-store",
      },
      params: {
        q,
        fields: "files(id, name, mimeType, modifiedTime)",
        orderBy: "modifiedTime desc",
      },
    });

    return data.files || [];
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? JSON.stringify(error.response?.data || error.message)
      : String(error);
    throw new Error(`ค้นหาไฟล์ไม่สำเร็จ: ${message}`);
  }
}