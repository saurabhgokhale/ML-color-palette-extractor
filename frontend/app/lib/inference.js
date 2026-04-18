"use client";

// --- Lab conversion (pure math, no library) ---
const D65 = [0.95047, 1.00000, 1.08883];

function sRGBtoLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function f(t) {
  const d = 6 / 29;
  return t > d ** 3 ? Math.cbrt(t) : t / (3 * d * d) + 4 / 29;
}

export function sRGBtoLab(r, g, b) {
  const lr = sRGBtoLinear(r);
  const lg = sRGBtoLinear(g);
  const lb = sRGBtoLinear(b);

  // Linear RGB → XYZ (sRGB D65 matrix, IEC 61966-2-1)
  const X = lr * 0.4124564 + lg * 0.3575761 + lb * 0.1804375;
  const Y = lr * 0.2126729 + lg * 0.7151522 + lb * 0.0721750;
  const Z = lr * 0.0193339 + lg * 0.1191920 + lb * 0.9503041;

  // XYZ → Lab
  const fx = f(X / D65[0]);
  const fy = f(Y / D65[1]);
  const fz = f(Z / D65[2]);

  return [
    116 * fy - 16,    // L*  (0–100)
    500 * (fx - fy),  // a*  (−128 to +127)
    200 * (fy - fz),  // b*  (−128 to +127)
  ];
}

function linearToSRGB(c) {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function finv(t) {
  const d = 6 / 29;
  return t > d ? t * t * t : 3 * d * d * (t - 4 / 29);
}

export function labToRGB(L, a, b_) {
  const fy = (L + 16) / 116;
  const X = finv(a / 500 + fy) * D65[0];
  const Y = finv(fy) * D65[1];
  const Z = finv(fy - b_ / 200) * D65[2];

  const r = linearToSRGB(3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z);
  const g = linearToSRGB(-0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z);
  const b = linearToSRGB(0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z);

  return [
    Math.round(Math.max(0, Math.min(255, r * 255))),
    Math.round(Math.max(0, Math.min(255, g * 255))),
    Math.round(Math.max(0, Math.min(255, b * 255))),
  ];
}

export function pixelsToLab(pixels) {
  return pixels.map(([r, g, b]) => sRGBtoLab(r, g, b));
}

// --- ml-kmeans (lazy dynamic import, never imported at top level) ---
let _kmeans = null;

async function getKmeans() {
  if (!_kmeans) {
    const mod = await import("ml-kmeans");
    _kmeans = mod.kmeans;
  }
  return _kmeans;
}

export async function runKmeans(pixels, K, seed) {
  const kmeans = await getKmeans();

  const result = kmeans(pixels, K, {
    initialization: "kmeans++",
    seed: seed,
  });

  // computeInformation returns [{centroid, error, size}]
  // error = SUM of squared distances per cluster (NOT mean)
  // CRITICAL: do NOT multiply c.error * c.size — error is already the sum
  const info = result.computeInformation(pixels);
  const totalInertia = info.reduce((sum, c) => sum + c.error, 0);

  return { centroids: result.centroids, inertia: totalInertia };
}

// --- Elbow detection (second-derivative finite difference method) ---
export function detectElbow(kValues, inertias) {
  const n = kValues.length;
  if (n < 3) return kValues[0];

  // First finite differences (negative — inertia decreasing as K increases)
  const deltas = [];
  for (let i = 1; i < n; i++) {
    deltas.push(inertias[i] - inertias[i - 1]);
  }

  // Second finite differences (positive at bend point — rate of decrease slows)
  const delta2 = [];
  for (let i = 1; i < deltas.length; i++) {
    delta2.push(deltas[i] - deltas[i - 1]);
  }

  // Elbow at largest second derivative (greatest upward curvature)
  let maxIdx = 0;
  for (let i = 1; i < delta2.length; i++) {
    if (delta2[i] > delta2[maxIdx]) maxIdx = i;
  }

  // delta2[maxIdx] aligns with kValues[maxIdx + 2] (offset: 2 from two finite difference steps)
  return kValues[maxIdx + 2];
}

// --- Hex conversion ---
export function rgbToHex(r, g, b) {
  const h = (n) => Math.round(n).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}
