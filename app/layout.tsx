
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gas Market | Gas Delivery Made Simple",
  description:
    "Discover gas suppliers, compare prices and order gas conveniently from your preferred local business.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
