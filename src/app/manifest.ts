import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jota Ponto",
    short_name: "Jota Ponto",
    description: "Registo de ponto com localização.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F3",
    theme_color: "#0F2F52",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
