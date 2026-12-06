import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tu pequeño universo",
    short_name: "Pequeño universo",
    description:
      "Un sistema solar hecho con cariño para una persona especial.",
    start_url: "/",
    display: "standalone",
    orientation: "landscape",
    background_color: "#05060f",
    theme_color: "#05060f",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
