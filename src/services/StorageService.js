import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";

const VAULT_DIR = `${FileSystem.documentDirectory}vault/`;
const ALBUM_NAME = "SultanIP Vault";

export const StorageService = {
  // --- Ichki vault papkasini yaratish ---
  init: async () => {
    const dir = await FileSystem.getInfoAsync(VAULT_DIR);
    if (!dir.exists) {
      await FileSystem.makeDirectoryAsync(VAULT_DIR, { intermediates: true });
    }
  },

  // --- MediaLibrary ruxsatini so'rash (faqat rasmlar uchun) ---
  requestPermission: async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync(false); // false = faqat rasm, audio emas
    if (status !== "granted") {
      throw new Error(
        "Galereya ruxsati berilmadi. Sozlamalardan ruxsat bering.",
      );
    }
  },

  // --- Shifrlangan rasmni ichki vault'ga saqlash (Gallery'ga EMAS) ---
  saveToVault: async (base64, name) => {
    await StorageService.init();
    const path = VAULT_DIR + name;
    await FileSystem.writeAsStringAsync(path, base64, { encoding: "base64" });
    return path;
  },

  // --- Deshifrlangan rasmni telefon gallereyasiga saqlash ---
  saveToGallery: async (base64, name) => {
    await StorageService.requestPermission();

    // Avval vaqtinchalik faylga yozamiz
    const tempPath = `${FileSystem.cacheDirectory}${name}`;
    await FileSystem.writeAsStringAsync(tempPath, base64, {
      encoding: "base64",
    });

    // Gallereyaga "SultanIP Vault" albomiga saqlaymiz
    const asset = await MediaLibrary.createAssetAsync(tempPath);
    await MediaLibrary.createAlbumAsync(ALBUM_NAME, asset, false);

    // Vaqtinchalik faylni o'chiramiz
    await FileSystem.deleteAsync(tempPath, { idempotent: true });

    return asset.uri;
  },

  // --- Vault'dagi barcha fayllarni olish ---
  getAll: async () => {
    await StorageService.init();
    const files = await FileSystem.readDirectoryAsync(VAULT_DIR);
    // Faqat PNG fayllarni qaytaramiz, tartib bo'yicha yangilari yuqorida
    return files
      .filter((f) => f.endsWith(".png"))
      .sort((a, b) => b.localeCompare(a))
      .map((f) => ({ name: f, uri: VAULT_DIR + f }));
  },

  // --- Vault'dan faylni o'chirish ---
  delete: async (uri) => {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  },

  // --- Vault hajmini hisoblash (MB) ---
  getVaultSize: async () => {
    await StorageService.init();
    const files = await FileSystem.readDirectoryAsync(VAULT_DIR);
    let totalBytes = 0;
    for (const f of files) {
      const info = await FileSystem.getInfoAsync(VAULT_DIR + f, { size: true });
      if (info.exists) totalBytes += info.size || 0;
    }
    return (totalBytes / (1024 * 1024)).toFixed(2); // MB
  },
};
