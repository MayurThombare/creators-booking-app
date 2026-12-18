import { viteSingleFile } from "vite-plugin-singlefile";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({ plugins: [tailwindcss(), viteSingleFile()] });
