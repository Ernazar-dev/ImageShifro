export const ChaosEngine = {
  // Paroldan deterministik seed hosil qilish
  getSeed: (password) => {
    if (!password || password.length === 0) {
      throw new Error("Parol bo'sh bo'lishi mumkin emas.");
    }

    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      hash = (hash << 5) - hash + password.charCodeAt(i);
      hash |= 0; // 32-bit integer
    }

    // Seed 0.1 - 0.9 oralig'ida bo'lishi kerak (logistik xarita uchun)
    let s = Math.abs(hash % 1000) / 1000;
    if (s < 0.1) s += 0.4;
    else if (s > 0.9) s -= 0.4;

    return s;
  },

  // Asosiy transformatsiya: ENCRYPT ham DECRYPT ham bir xil (XOR simmetrik)
  // onProgress: 0-100 orasida progress chaqiradi
  transformAsync: async (rgba, password, onProgress) => {
    return new Promise((resolve, reject) => {
      try {
        let x = ChaosEngine.getSeed(password);
        const r = 3.999; // Logistik xarita parametri (kaos zonasi)
        const len = rgba.length;

        // Chunk hajmi: juda kichik bo'lsa UI freeze, juda katta bo'lsa sekin progress
        const chunkSize = Math.max(4, Math.floor(len / 50) * 4); // ~2% lik qismlar
        let i = 0;

        function processChunk() {
          const end = Math.min(i + chunkSize, len);

          for (; i < end; i += 4) {
            // Logistik xarita: x = r * x * (1 - x)
            x = r * x * (1 - x);
            const mask = (x * 255) | 0;

            rgba[i] ^= mask; // R kanali
            rgba[i + 1] ^= mask; // G kanali
            rgba[i + 2] ^= mask; // B kanali
            // Alpha kanalini (i+3) o'zgartirmaymiz - shaffoflik buzilmasin
          }

          const progress = Math.floor((i / len) * 100);
          onProgress(progress);

          if (i < len) {
            // setTimeout(0) - UI thread'ga nafas olishga imkon beradi
            setTimeout(processChunk, 0);
          } else {
            resolve(rgba);
          }
        }

        processChunk();
      } catch (err) {
        reject(err);
      }
    });
  },
};
