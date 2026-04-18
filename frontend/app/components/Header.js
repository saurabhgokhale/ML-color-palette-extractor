export default function Header() {
  return (
    <header className="text-center mb-2">
      <h1 className="text-4xl font-bold">Color Palette Extractor</h1>
      <p className="text-gray-500 mt-1">Upload a photo and extract its dominant colors using K-Means clustering</p>
    </header>
  );
}
