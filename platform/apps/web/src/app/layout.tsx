import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://lobbyingandlaw.com"),
  title: { default: "Lobbying and The Law | ADR, Legal & Public Affairs", template: "%s | Lobbying and The Law" },
  description: "Institutional ADR, bank recovery mediation, legal advisory and lawful public-affairs services in Bangladesh.",
  applicationName: "Lobbying and The Law",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
