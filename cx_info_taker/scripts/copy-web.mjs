import { mkdir, copyFile } from "node:fs/promises";
import { build } from "esbuild";

await mkdir("www", { recursive: true });
await build({
  entryPoints: ["src/firebase-cloud.js"],
  bundle: true,
  format: "iife",
  globalName: "FirebaseCloud",
  outfile: "firebase-cloud.js",
  platform: "browser",
  target: ["es2020"],
  minify: true,
});
await build({
  entryPoints: ["src/item-camera.js"],
  bundle: true,
  format: "iife",
  outfile: "www/item-camera.js",
  platform: "browser",
  target: ["es2020"],
  minify: true,
});
await copyFile("index.html", "www/index.html");
await copyFile("firebase-cloud.js", "www/firebase-cloud.js");
