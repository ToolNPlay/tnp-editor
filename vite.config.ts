import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/main.ts"),
      name: "TnpEditor",
      formats: ["es", "umd"],
      fileName: (format) => `tnp-editor.${format}.js`
    },
    rollupOptions: {
      output: {
        globals: {
          // Add external libs here if needed in the future
        }
      }
    },
    sourcemap: true,
    minify: "esbuild"
  }
});
