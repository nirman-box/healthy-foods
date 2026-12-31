import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["tests/integration/**/*.test.{ts,tsx}"],
    fileParallelism: true,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
});
