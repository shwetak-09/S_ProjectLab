import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SmartOrg Labs",
    template: "%s · SmartOrg Labs",
  },
  description:
    "SmartOrg Labs is the canonical documentation portal for SmartOrg template schema (Data Structure, App Structure, Portfolio Structure).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
