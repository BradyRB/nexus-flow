import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NexusFlow | Plan, Build, and Deliver Faster",
    template: "%s | NexusFlow",
  },
  description:
    "NexusFlow is a modern project management SaaS for planning projects, tracking tasks, and shipping with clarity.",
  openGraph: {
    title: "NexusFlow",
    description: "Plan, Build, and Deliver Faster.",
    type: "website",
  },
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
