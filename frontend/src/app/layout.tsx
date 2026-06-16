import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gestión de Productos",
  description: "Sistema de gestión de productos con .NET 8 y Next.js 15",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={`${geist.className} antialiased bg-gray-50`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "10px",
              boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
            },
            success: { iconTheme: { primary: "#2563eb", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
