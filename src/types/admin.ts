export type PermissionKey =
  | "content.view"
  | "content.create"
  | "content.edit_meta"
  | "content.delete"
  | "media.upload_video"
  | "media.upload_poster"
  | "roles.manage"
  | "users.manage";

export interface PermissionDef {
  key: PermissionKey;
  labelUz: string;
  descUz: string;
}

export const ALL_PERMISSIONS: PermissionDef[] = [
  {
    key: "content.view",
    labelUz: "Katalogni ko‘rish",
    descUz: "Admin panelda filmlar va bo‘limlar ro‘yxatini ko‘rish",
  },
  {
    key: "content.create",
    labelUz: "Yangi film/konsert qo‘shish",
    descUz: "Yangi kontent yaratish va TMDB’dan avto-to‘ldirish",
  },
  {
    key: "content.edit_meta",
    labelUz: "Ma’lumotlarni tahrirlash",
    descUz: "Nom, tavsif, janr, modul, reyting va tillarni o‘zgartirish",
  },
  {
    key: "content.delete",
    labelUz: "Kontentni o‘chirish",
    descUz: "Qo‘shilgan film yoki konsertlarni o‘chirish",
  },
  {
    key: "media.upload_video",
    labelUz: "Video yuklash (Montajor)",
    descUz: "MP4/WebM video fayl, HLS (.m3u8) yoki treyler yuklash va almashtirish",
  },
  {
    key: "media.upload_poster",
    labelUz: "Poster / Oblojka yuklash (Dizayner)",
    descUz: "Vertikal poster (2:3) va gorizontal banner (16:9) rasmlarini yuklash",
  },
  {
    key: "roles.manage",
    labelUz: "Rollarni boshqarish",
    descUz: "Yangi rol yaratish, ruxsatlarni o‘zgartirish va o‘chirish",
  },
  {
    key: "users.manage",
    labelUz: "Xodimlar (Login/Parol)",
    descUz: "Xodimlarga login, parol va rol biriktirish",
  },
];

export interface StudioRole {
  id: string;
  name: string;
  description: string;
  color: string;
  permissions: PermissionKey[];
  isSystem?: boolean;
}

export interface StudioUser {
  id: string;
  fullName: string;
  username: string;
  passwordHash: string;
  roleId: string;
  active: boolean;
  createdAt: string;
}

export interface SafeStudioUser {
  id: string;
  fullName: string;
  username: string;
  roleId: string;
  roleName: string;
  roleColor: string;
  permissions: PermissionKey[];
  active: boolean;
  createdAt: string;
}

export interface ItemMediaOverride {
  id: string;
  title?: string;
  description?: string;
  posterUrl?: string;
  backdropUrl?: string;
  hlsUrl?: string;
  fallbackMp4Url?: string;
  youtubeTrailerKey?: string;
  updatedBy?: string;
  updatedAt: string;
}
