import type { Metadata } from "next";
import "@streamline/ui/station.css";
import "./globals.css";
import { AuthSessionProvider } from "./_ui/AuthSession";
import { SiteHeader } from "./_ui/SiteHeader";
export const metadata: Metadata = {
  title: { default: "LiveCast — Discover", template: "%s · LiveCast" },
  description:
    "Explore independent broadcasts in music, design, and technology.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <AuthSessionProvider>
          <SiteHeader />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
