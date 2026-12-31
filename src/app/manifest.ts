import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CodePro Academy — Laboratorio de Python, Java y C#",
    short_name: "CodePro",
    description:
      "Laboratorio interactivo profesional de programación desde cero hasta intermedio-avanzado en Python 3.14, Java 25 LTS y C# 14.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    lang: "es",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
