import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/openzfs-capacity-planner/",
  plugins: [react()],
  build: { outDir: "dist/pages" },
});
