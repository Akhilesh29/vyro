import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

const themeScript = `(function(){try{var raw=localStorage.getItem("vyro.v1");var theme="dark";if(raw){var data=JSON.parse(raw);if(data.themeChosen&&(data.theme==="dark"||data.theme==="light"))theme=data.theme;}document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;}catch(e){}})();`;

export const metadata: Metadata = {
  title: { default: "Vyro", template: "%s · Vyro" },
  description: "Fitness that adapts. Never start over.",
  applicationName: "Vyro",
  appleWebApp: { capable: true, title: "Vyro", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <Providers>
          <div id="content">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
