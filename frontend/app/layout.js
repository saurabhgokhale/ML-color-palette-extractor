import localFont from "next/font/local";
import "./globals.css";

const montserrat = localFont({
  src: "./fonts/montserrat-latin-wght-normal.woff2",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

export const metadata = {
  title: "Color Palette Extractor",
  description: "Extract dominant colors from any image using K-Means clustering",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={montserrat.variable + " antialiased"}>
        {children}
      </body>
    </html>
  );
}
