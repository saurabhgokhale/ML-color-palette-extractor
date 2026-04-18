"use client";
import { useRef } from "react";
import { SwatchRow } from "./OutputPanel";

export default function InputPanel({
  imageUrl,
  rgbCentroids,
  labCentroids,
  currentK,
  currentInertia,
  loading,
  error,
  onImageSelect,
  onKChange,
  onRerun,
  presets,
  onPresetClick,
}) {
  const fileInputRef = useRef(null);

  function handleFile(e) {
    const file = e.target.files[0];
    if (file) {
      onImageSelect(file);
    }
  }

  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold mb-4">Extract Colors</h2>

      {/* Upload zone or image preview */}
      {!imageUrl ? (
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg h-[120px] flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="text-gray-400 text-2xl mb-1">{"\u2191"}</span>
          <span className="text-sm text-gray-500">Drop an image here or click to upload</span>
          <span className="text-sm text-gray-400 mt-1">JPEG or PNG</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <img
            src={imageUrl}
            alt="Uploaded image"
            className="max-w-full max-h-[200px] rounded-lg mx-auto object-contain"
          />
          <button
            type="button"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            Change image
          </button>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleFile}
      />

      {/* K slider */}
      <div className="flex items-center gap-4 mt-4">
        <span className="text-sm text-gray-700 whitespace-nowrap">K = {currentK}</span>
        <input
          type="range"
          min={2}
          max={8}
          step={1}
          value={currentK}
          onChange={(e) => onKChange(+e.target.value)}
          className="flex-1 h-2 rounded-full appearance-none cursor-pointer accent-blue-600"
        />
        <span className="text-sm font-bold text-gray-900 w-6 text-right">{currentK}</span>
      </div>

      {/* Preset "Break It" buttons (UI-07) */}
      {presets && presets.length > 0 && (
        <div className="flex gap-2 mt-4 flex-wrap">
          <span className="text-xs text-gray-400 self-center mr-1">Try:</span>
          {presets.map((p) => (
            <button
              key={p.filename}
              onClick={() => onPresetClick(p.filename)}
              disabled={loading}
              className="px-3 py-1.5 text-sm rounded-full border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Loading state */}
      {loading && !rgbCentroids && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-500 text-sm text-center animate-pulse mt-4">
          Extracting palette...
        </div>
      )}

      {/* Error display */}
      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}

      {/* Palette display */}
      {rgbCentroids && rgbCentroids.length > 0 && (
        <div className="mt-4 space-y-4">
          <SwatchRow centroids={rgbCentroids} label="RGB Space" />
          <SwatchRow centroids={labCentroids} label="Lab Space" />
        </div>
      )}

      {/* Re-run button + inertia */}
      {rgbCentroids && rgbCentroids.length > 0 && (
        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={onRerun}
            disabled={loading || !rgbCentroids}
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Re-run Clustering
          </button>
          {currentInertia != null && (
            <span className="text-sm text-gray-500">
              Inertia: {currentInertia.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
