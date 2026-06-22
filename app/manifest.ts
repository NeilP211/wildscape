import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wildscape - National Parks Explorer",
    short_name: "Wildscape",
    description:
      "Discover, understand, and plan trips to all U.S. National Park Service units.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#226845",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
