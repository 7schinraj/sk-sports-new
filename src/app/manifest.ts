import type { MetadataRoute } from "next";

// "Add to Home screen" opens the order form full screen, like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SK SPORTS — Jersey orders",
    short_name: "SK SPORTS",
    description: "Send your team's jersey order to SK SPORTS.",
    start_url: "/order",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
