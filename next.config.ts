import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  // Emits /match/index.html, which any static host and the service worker can serve.
  trailingSlash: true,
  // This project has its own claude.md, so leave out Next.js's generated agent rules.
  agentRules: false,
};

export default config;
