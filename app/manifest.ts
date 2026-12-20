import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tinybow",
    short_name: "Tinybow",
    description: "Personal gifts you unwrap on a phone.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f3b2e",
    theme_color: "#0f3b2e",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
