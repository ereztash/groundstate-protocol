import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { insightSlugsDefine } from "./insightSlugs";
import { articleHtml } from "./articleHtml";

export default defineConfig({
  plugins: [articleHtml(), react()],
  define: { ...insightSlugsDefine, __BUILT_AT__: Date.now() },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
