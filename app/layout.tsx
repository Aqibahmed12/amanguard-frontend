import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AmanGuard AI — Emergency Response Command Center",
  description:
    "AI-powered real-time crisis management and emergency dispatch platform for Karachi. Multi-agent orchestration with live maps.",
  keywords: ["emergency response", "crisis management", "AI dispatch", "Karachi", "AmanGuard"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head />
      <body>{children}</body>
    </html>
  );
}
