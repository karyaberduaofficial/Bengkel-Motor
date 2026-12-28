import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "var(--mc-obsidian)",
        surface: "var(--mc-surface)",
        graphite: "var(--mc-graphite)",
        bronze: "var(--mc-bronze)",
        "bronze-hi": "var(--mc-bronze-hi)",
        ivory: "var(--mc-ivory)",
        muted: "var(--mc-muted)",
        slate: "var(--mc-slate)",
        teal: "var(--mc-teal)",
        amber: "var(--mc-amber)",
        crimson: "var(--mc-red)",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "Bahnschrift", "sans-serif"],
        sans: ["var(--font-jakarta)", "Segoe UI", "sans-serif"],
        mono: ["var(--font-jetbrains)", "Cascadia Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
