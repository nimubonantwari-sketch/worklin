import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WORKLIN — Work anytime. Earn every hour.",
  description: "Find trusted work and connect with reliable workers in Rwanda and beyond.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}