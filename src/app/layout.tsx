import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import "./globals.css";

// System font stack only (see src/styles/tokens.css) — no next/font, no font files.

export const metadata: Metadata = {
  title: {
    default: "SK SPORTS — Jersey orders",
    template: "%s · SK SPORTS",
  },
  description: "Send your team's jersey order to SK SPORTS.",
  robots: { index: false, follow: false },
  applicationName: "SK SPORTS",
  appleWebApp: { capable: true, title: "SK SPORTS", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full bg-bg">
      <body className="flex min-h-full flex-col bg-bg text-body text-text">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              "!rounded-md !border !border-border !bg-surface !text-body !text-text !shadow-lg",
          }}
        />
      </body>
    </html>
  );
}
