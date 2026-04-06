import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#f5f5f7",
        sand: "#f0f1f4",
        dune: "#d2d2d7",
        ember: "#0071e3",
        emberDark: "#005bb5",
        tide: "#6e6e73",
        night: "#1d1d1f",
        mist: "#ffffff",
        slate: "#6e6e73",
        pearl: "#ffffff",
        line: "#d2d2d7",
      },
      boxShadow: {
        float: "0 24px 80px rgba(29, 29, 31, 0.08)",
        card: "0 10px 30px rgba(29, 29, 31, 0.06)",
        panel: "0 24px 72px rgba(29, 29, 31, 0.08)",
        ink: "0 12px 24px rgba(29, 29, 31, 0.14)",
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(0,113,227,0.12), transparent 40%), radial-gradient(circle at 85% 20%, rgba(110,110,115,0.12), transparent 32%), linear-gradient(135deg, #ffffff 0%, #f6f7fb 52%, #f1f2f6 100%)",
        "editorial-glow":
          "radial-gradient(circle at top left, rgba(0,113,227,0.10), transparent 28%), radial-gradient(circle at 85% 10%, rgba(110,110,115,0.10), transparent 26%), linear-gradient(180deg, rgba(255,255,255,0.96), rgba(246,247,251,0.94))",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
