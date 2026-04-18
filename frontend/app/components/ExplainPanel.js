"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

export default function ExplainPanel({ elbowData, detectedElbow, currentK }) {
  if (!elbowData || elbowData.length === 0) {
    return (
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold mb-4">Elbow Curve</h2>
        <p className="text-gray-400">Upload an image to see the elbow curve</p>
      </section>
    );
  }

  const renderDot = (props) => {
    const { cx, cy, payload } = props;
    if (payload.k === currentK) {
      return (
        <circle
          key={`dot-${payload.k}`}
          cx={cx}
          cy={cy}
          r={7}
          fill="#2563eb"
          stroke="#1d4ed8"
          strokeWidth={2}
        />
      );
    }
    return (
      <circle
        key={`dot-${payload.k}`}
        cx={cx}
        cy={cy}
        r={3}
        fill="#94a3b8"
        stroke="none"
        strokeWidth={0}
      />
    );
  };

  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold mb-4">Elbow Curve</h2>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={elbowData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis
              dataKey="k"
              label={{ value: "K (clusters)", position: "insideBottom", offset: -10, fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(v) => v.toLocaleString()}
              tick={{ fontSize: 11, fill: "#6b7280" }}
              width={60}
            />
            <Tooltip
              formatter={(v) => [v.toLocaleString(), "Inertia"]}
              labelFormatter={(k) => "K = " + k}
            />
            <ReferenceLine
              x={detectedElbow}
              stroke="#f59e0b"
              strokeDasharray="6 3"
              label={{ value: "Elbow (K=" + detectedElbow + ")", position: "top", fontSize: 11, fill: "#f59e0b" }}
            />
            <Line
              type="monotone"
              dataKey="inertia"
              stroke="#2563eb"
              strokeWidth={2}
              dot={renderDot}
              activeDot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-gray-500 mt-2">
        The elbow marks where adding more clusters stops improving significantly. Your current K is shown as the large dot.
      </p>
      <div className="mt-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
        <h3 className="text-sm font-bold text-gray-700 mb-2">Why Lab Space?</h3>
        <p className="text-sm text-gray-600 leading-relaxed">
          RGB measures color by mixing red, green, and blue light -- but equal RGB distances do not match how humans see color differences. Two blues that look very different to your eyes can sit close together in RGB. Lab color space was designed to match human perception: equal distances in Lab correspond to equal perceived differences. That is why Lab clustering often produces palettes that feel more balanced and distinct.
        </p>
      </div>
    </section>
  );
}
