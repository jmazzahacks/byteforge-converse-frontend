import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ByteforgeConverse — Demo",
  description: "Reference UI for the ByteforgeConverse backend.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
