"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Header from "./components/Header";
import InputPanel from "./components/InputPanel";
import ExplainPanel from "./components/ExplainPanel";
import HowItWorks from "./components/HowItWorks";

const PRESETS = [
  { filename: "sunset.jpg", label: "Sunset" },
  { filename: "solid_color.jpg", label: "Solid Color" },
  { filename: "grayscale.jpg", label: "Grayscale" },
  { filename: "rainbow.jpg", label: "Rainbow" },
];

export default function Home() {
  const [pixels, setPixels] = useState(null);
  const [labPixels, setLabPixels] = useState(null);
  const [rgbCentroids, setRgbCentroids] = useState(null);
  const [labCentroids, setLabCentroids] = useState(null);
  const [elbowData, setElbowData] = useState(null);
  const [detectedElbow, setDetectedElbow] = useState(null);
  const [currentK, setCurrentK] = useState(5);
  const [currentInertia, setCurrentInertia] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  const inferenceRef = useRef(null);
  const imageUtilsRef = useRef(null);

  // Lazy-load inference and imageUtils modules on mount (never at top level — avoids SSR issues)
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const [infMod, imgMod] = await Promise.all([
          import("./lib/inference"),
          import("./lib/imageUtils"),
        ]);
        if (!cancelled) {
          inferenceRef.current = infMod;
          imageUtilsRef.current = imgMod;
          setReady(true);
        }
      } catch (err) {
        console.error("Module load failed:", err);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // Main pipeline: extract pixels → elbow data for K=2..8 → cluster at currentK for RGB + Lab
  const handleImageUpload = useCallback(
    async (file) => {
      if (!inferenceRef.current || !imageUtilsRef.current) return;
      const inf = inferenceRef.current;
      const img = imageUtilsRef.current;

      setLoading(true);
      setError(null);
      const url = URL.createObjectURL(file);
      setImageUrl(url);

      try {
        // Step 1: Extract pixels (downsampled to 100×100 inside extractPixels)
        const pxls = await img.extractPixels(file);
        const labPxls = inf.pixelsToLab(pxls);
        setPixels(pxls);
        setLabPixels(labPxls);

        // Step 2: Compute elbow data for K=2..8 (D-12)
        const kValues = [2, 3, 4, 5, 6, 7, 8];
        const elbow = [];
        for (const k of kValues) {
          const { inertia } = await inf.runKmeans(
            pxls,
            k,
            Math.floor(Math.random() * 1e9)
          );
          elbow.push({ k, inertia });
        }
        const detected = inf.detectElbow(
          kValues,
          elbow.map((d) => d.inertia)
        );
        setElbowData(elbow);
        setDetectedElbow(detected);

        // Step 3: Cluster at currentK for RGB + Lab (D-09)
        const seed = Math.floor(Math.random() * 1e9);
        const { centroids: rgbC, inertia: inert } = await inf.runKmeans(
          pxls,
          currentK,
          seed
        );
        const { centroids: labCRaw } = await inf.runKmeans(
          labPxls,
          currentK,
          seed
        );
        const labC = labCRaw.map(([L, a, b]) => inf.labToRGB(L, a, b));

        setRgbCentroids(rgbC);
        setLabCentroids(labC);
        setCurrentInertia(inert);
      } catch (err) {
        console.error("Palette extraction failed:", err);
        setError("Could not read this image. Try a different JPEG or PNG file.");
      } finally {
        setLoading(false);
      }
    },
    [currentK]
  );

  // Re-run K-Means at new K value with cached pixels (D-06)
  const handleKChange = useCallback(
    async (newK) => {
      setCurrentK(newK);
      if (!pixels || !labPixels || !inferenceRef.current) return;
      const inf = inferenceRef.current;

      const seed = Math.floor(Math.random() * 1e9);
      const { centroids: rgbC, inertia: inert } = await inf.runKmeans(
        pixels,
        newK,
        seed
      );
      const { centroids: labCRaw } = await inf.runKmeans(labPixels, newK, seed);
      const labC = labCRaw.map(([L, a, b]) => inf.labToRGB(L, a, b));

      setRgbCentroids(rgbC);
      setLabCentroids(labC);
      setCurrentInertia(inert);
    },
    [pixels, labPixels]
  );

  // Re-run K-Means at same K with a new seed to demonstrate non-determinism (D-16, D-17)
  const handleRerun = useCallback(async () => {
    if (!pixels || !labPixels || !inferenceRef.current) return;
    const inf = inferenceRef.current;

    const seed = Date.now();
    const { centroids: rgbC, inertia: inert } = await inf.runKmeans(
      pixels,
      currentK,
      seed
    );
    const { centroids: labCRaw } = await inf.runKmeans(labPixels, currentK, seed);
    const labC = labCRaw.map(([L, a, b]) => inf.labToRGB(L, a, b));

    setRgbCentroids(rgbC);
    setLabCentroids(labC);
    setCurrentInertia(inert);
  }, [pixels, labPixels, currentK]);

  // Fetch a preset image from /samples/ and run it through the upload pipeline (UI-07)
  const handlePreset = useCallback(
    async (filename) => {
      try {
        const response = await fetch(`/samples/${filename}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const blob = await response.blob();
        const file = new File([blob], filename, { type: blob.type });
        await handleImageUpload(file);
      } catch (err) {
        console.error("Failed to load preset:", err);
        setError("Could not load preset image.");
      }
    },
    [handleImageUpload]
  );

  return (
    <main className="max-w-7xl mx-auto px-2 sm:px-4 py-8 flex flex-col gap-6">
      <Header />
      <InputPanel
        imageUrl={imageUrl}
        rgbCentroids={rgbCentroids}
        labCentroids={labCentroids}
        currentK={currentK}
        currentInertia={currentInertia}
        loading={loading}
        error={error}
        onImageSelect={handleImageUpload}
        onKChange={handleKChange}
        onRerun={handleRerun}
        presets={PRESETS}
        onPresetClick={handlePreset}
      />
      {(rgbCentroids || elbowData) && (
        <ExplainPanel
          elbowData={elbowData}
          detectedElbow={detectedElbow}
          currentK={currentK}
        />
      )}
      <HowItWorks />
    </main>
  );
}
