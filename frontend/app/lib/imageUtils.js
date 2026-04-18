"use client";

export function extractPixels(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const TARGET = 100;
      const canvas = document.createElement("canvas");
      canvas.width = TARGET;
      canvas.height = TARGET;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, TARGET, TARGET);

      const imageData = ctx.getImageData(0, 0, TARGET, TARGET);
      const data = imageData.data; // Uint8ClampedArray, length = 100*100*4 (RGBA)

      // Filter to [R, G, B] triples, skip alpha
      const pixels = [];
      for (let i = 0; i < data.length; i += 4) {
        pixels.push([data[i], data[i + 1], data[i + 2]]);
      }
      // pixels.length === 10,000

      URL.revokeObjectURL(url);
      resolve(pixels);
    };

    img.onerror = reject;
    img.src = url;
  });
}
