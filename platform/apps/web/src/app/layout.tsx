import type { Metadata } from "next";
import "./globals.css";
import "./glass-theme.css";
import "./content-theme.css";
import "./application-theme.css";
import "./payment-result-theme.css";
import "./gateway-settings-theme.css";
import "./admin-ai-theme.css";
import "./ai-assistant.css";
import "./admin-design-system.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://lobbyingandlaw.com"),
  title: { default: "Lobbying and The Law | Mediation, Legal & Advisory", template: "%s | Lobbying and The Law" },
  description: "Institutional mediation, legal intelligence, business recovery and strategic advisory services in Bangladesh.",
  applicationName: "Lobbying and The Law",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
