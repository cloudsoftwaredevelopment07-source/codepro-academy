import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeHydrator } from "@/components/theme/theme-hydrator";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  applicationName: "CodePro Academy",
  title: {
    default: "CodePro Academy — Laboratorio de Python, Java y C#",
    template: "%s · CodePro Academy",
  },
  description:
    "Laboratorio profesional interactivo en español para dominar programación desde cero hasta nivel intermedio-avanzado en Python 3.14, Java 25 LTS y C# 14.",
  appleWebApp: {
    capable: true,
    title: "CodePro Academy",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  themeColor: "#09090b",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      data-theme="dark"
      data-ligatures="false"
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-blue-500/30 selection:text-white">
        <ThemeHydrator />
        {children}
      </body>
    </html>
  );
}
