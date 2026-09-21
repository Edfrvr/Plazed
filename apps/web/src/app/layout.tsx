import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { LaunchScreen } from "@/components/launch-screen";
import { AppGate } from "@/components/signin/app-gate";
import { TapFeedback } from "@/components/tap-feedback";
import { splashFile, splashScreens } from "@/lib/splash-screens";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Plazed",
    template: "%s | Plazed",
  },
  description: "Order from the food spots you already love.",
  // iPhone: the name under the home screen icon, dark status bar text on white,
  // and the red opening screen with the icon instead of a blank white one.
  appleWebApp: {
    title: "Plazed",
    statusBarStyle: "default",
    startupImage: splashScreens.map((screen) => ({
      url: splashFile(screen),
      media: `(device-width: ${screen.width}px) and (device-height: ${screen.height}px) and (-webkit-device-pixel-ratio: ${screen.ratio}) and (orientation: portrait)`,
    })),
  },
  // Next.js writes the newer mobile-web-app-capable tag; iPhone still needs its
  // own name for it before it uses the startup images above.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <LaunchScreen />
        <AppGate />
        <TapFeedback />
        {children}
      </body>
    </html>
  );
}
