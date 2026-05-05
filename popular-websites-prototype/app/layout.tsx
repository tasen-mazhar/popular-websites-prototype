import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Popular Websites Prototype",
  description: "Bangladesh first AI powered patient helpline prototype.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
