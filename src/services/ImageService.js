import UPNG from "upng-js";
import { Buffer } from "buffer";
import * as ImageManipulator from "expo-image-manipulator";
import { ChaosEngine } from "./ChaosEngine";

// Maksimal o'lcham - xotira to'lib qolmasligi uchun
const MAX_WIDTH = 1200;

export const ImageService = {
  process: async (uri, password, onProgress) => {
    try {
      onProgress(0);

      // 1. Rasmni optimallashtirish
      const manip = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: MAX_WIDTH } }],
        { format: "png", base64: true },
      );

      onProgress(5);

      // 2. PNG dekodlash
      const imgBuffer = Buffer.from(manip.base64, "base64");
      const imgData = UPNG.decode(imgBuffer);

      if (!imgData || !imgData.width || !imgData.height) {
        throw new Error("Rasm o'qib bo'lmadi. Boshqa formatda sinab ko'ring.");
      }

      const rgba = new Uint8Array(UPNG.toRGBA8(imgData)[0]);

      onProgress(10);

      // 3. Shifrlash / Deshifrlash (XOR simmetrik - bir xil operatsiya)
      const processedRgba = await ChaosEngine.transformAsync(
        rgba,
        password,
        // 10% dan 90% gacha progress
        (p) => onProgress(10 + Math.floor(p * 0.8)),
      );

      onProgress(90);

      // 4. Qayta PNG encode qilish (siqmasdan - maksimal sifat)
      const newPng = UPNG.encode(
        [processedRgba.buffer],
        imgData.width,
        imgData.height,
        0, // 0 = yo'qotishsiz
      );

      onProgress(100);

      return Buffer.from(newPng).toString("base64");
    } catch (error) {
      console.error("ImageService xatosi:", error);
      throw error;
    }
  },

  // Rasm metadata'sini olish (kelajakda kerak bo'lishi mumkin)
  getInfo: async (uri) => {
    try {
      const manip = await ImageManipulator.manipulateAsync(uri, [], {
        format: "png",
        base64: false,
      });
      return { width: manip.width, height: manip.height, uri: manip.uri };
    } catch {
      return null;
    }
  },
};
