import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Dental Mancera | Dentista en Naucalpan y citas en línea",
  description:
    "Conoce los servicios de la Dra. Nelly Mancera en Santa María Nativitas, Naucalpan. Consulta precios de referencia y agenda tu cita dental en línea.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.svg", apple: "/icon-192.png" },
  appleWebApp: {
    capable: true,
    title: "Dental Mancera",
    statusBarStyle: "default",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#183e36",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
