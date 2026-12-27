import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Oka R — Admin Panel",
  },
  description: "Oka R — private admin panel.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Oka R — Admin Panel",
    description: "Oka R — private admin panel.",
    siteName: "Oka R",
  },
  twitter: {
    card: "summary",
    title: "Oka R — Admin Panel",
    description: "Oka R — private admin panel.",
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
