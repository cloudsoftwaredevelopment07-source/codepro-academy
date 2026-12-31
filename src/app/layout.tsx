import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible,
  Atkinson_Hyperlegible_Mono,
  JetBrains_Mono,
} from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import { OfflineSync } from "@/components/offline/offline-sync";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  applicationName: "CodePro Academy",
  title: {
    default: "CodePro Academy",
    template: "%s · CodePro Academy",
  },
  description:
    "Academia interactiva para aprender programación desde cero hasta nivel intermedio-avanzado en Python 3.14, Java 25 y C# 14.",
  appleWebApp: {
    capable: true,
    title: "CodePro Academy",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  themeColor: "#0f766e",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${atkinson.variable} ${jetbrains.variable} ${atkinsonMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <SerwistProvider swUrl="/serwist/sw.js">
          <OfflineSync />
          {children}
        </SerwistProvider>
      </body>
    </html>
  );
}
