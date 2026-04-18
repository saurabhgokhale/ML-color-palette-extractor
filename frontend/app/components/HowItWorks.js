"use client";
import { useState } from "react";

export default function HowItWorks() {
  const [open, setOpen] = useState(false);
  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <h2 className="text-xl font-bold">How It Works</h2>
        <span className="text-gray-400 text-xl">{open ? "\u25B2" : "\u25BC"}</span>
      </button>
      {open && (
        <div className="mt-4 text-gray-600 text-sm leading-relaxed space-y-2">
          <p>
            K-Means is a clustering algorithm that groups data points into K clusters. For
            color palette extraction, each pixel in your image is a data point with three
            values: its red, green, and blue color channels.
          </p>
          <p>
            The algorithm starts by placing K random center points (centroids) in color
            space. Then it repeats two steps: assign every pixel to its nearest centroid,
            and move each centroid to the average of its assigned pixels. After a few
            rounds, the centroids settle into positions that represent the dominant colors.
          </p>
          <p>
            Because the initial centroids are placed randomly, running K-Means twice on
            the same image can produce different palettes. This is called non-determinism.
            Click Re-run Clustering to see it in action.
          </p>
          <p>
            The elbow curve helps you choose the right K. As K increases, the total
            distance from pixels to their centroids (inertia) always decreases -- but at
            some point, adding more clusters barely helps. That bend in the curve is the
            elbow, and it suggests the natural number of dominant colors in your image.
          </p>
        </div>
      )}
    </section>
  );
}
