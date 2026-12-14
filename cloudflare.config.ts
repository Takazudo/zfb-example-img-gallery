import { bindings, defineConfig } from "cf/config";

export default defineConfig(({
  mode, isPreview,
}) => {
  const preview = mode === "preview" || isPreview;
  return {
    worker: {
      name: preview ? "zfb-example-img-gallery-preview" : "zfb-example-img-gallery",
      entrypoint: "./dist/_worker.js",
      compatibilityDate: "2026-05-01",
      compatibilityFlags: ["nodejs_compat"],
      workersDev: true,
      previewUrls: true,
      // Keep the existing domain attached until the new address is verified.
      domains: preview ? [] : ["zfb-example-img-gallery.zudolab.dev", "zfb-example-img-gallery.takazudomodular.com"],
      assets: {
        notFoundHandling: "404-page",
      runWorkerFirst: [
  "/", "/page/*",
  "/photos/*",
  "/authors", "/authors/*",
  "/tags", "/tags/*",
  "/favorites", "/favorites/*",
  "/my-photos", "/my-photos/*",
  "/img/*",
  "/og/*",
  "/robots.txt", "/sitemap.xml",
  "/register", "/login", "/logout", "/settings", "/upload",
],
      },
      env: {
        ASSETS: bindings.assets(),
        DB: bindings.d1({
          id: preview ? "7800c2ac-09db-4aa8-af73-ba0dd1839311" : "36e7edc4-4251-46b1-ba11-b2dec0d06e3a",
        }),
      BUCKET: bindings.r2({ name: preview ? "img-gallery-preview" : "img-gallery" }),
      IMAGES: bindings.images(),
      },
    },
  };
});
