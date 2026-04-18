"use client";
import { rgbToHex } from "../lib/inference";

export function SwatchRow({ centroids, label }) {
  if (!centroids || centroids.length === 0) {
    return null;
  }

  return (
    <div>
      <p className="text-sm font-medium text-gray-600 mb-2">{label}</p>
      <div className="flex gap-2">
        {centroids.map(([r, g, b], i) => {
          const hex = rgbToHex(r, g, b);
          return (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <div
                className="w-full aspect-square rounded-lg border border-gray-200 shadow-sm"
                style={{ backgroundColor: hex }}
              />
              <span className="text-sm text-gray-500 font-mono">{hex}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SwatchRow;
