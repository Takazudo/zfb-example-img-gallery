import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

import cfConfig from "../../cloudflare.config";

const wranglerConfig = readFileSync("wrangler.toml", "utf8");
const zfbConfig = readFileSync("zfb.config.ts", "utf8");

describe("production origin configuration", () => {
  it("keeps dashboard domains separate from CI and preview resources isolated", () => {
    const production = cfConfig({ mode: "production", isPreview: false }).worker;
    const preview = cfConfig({ mode: "preview", isPreview: true }).worker;
    const site = zfbConfig.match(/\bsite:\s*"([^"]+)"/);
    expect(site?.[1]).toBe("https://zfb-example-img-gallery.zudolab.dev");
    expect(production).not.toHaveProperty("domains");
    expect(preview).not.toHaveProperty("domains");
    expect(preview.env.DB.id).not.toBe(production.env.DB.id);
    expect(preview.env.BUCKET.name).not.toBe(production.env.BUCKET.name);
  });

  it("routes both bare and child My Photos paths through the Worker", () => {
    const config = cfConfig({ mode: "production", isPreview: false }).worker;
    expect(config.assets.runWorkerFirst).toEqual(
      expect.arrayContaining(["/my-photos", "/my-photos/*"]),
    );
    expect(wranglerConfig).toMatch(/"\/my-photos", "\/my-photos\/\*"/);
  });

  it("routes both bare and child Favorites paths through the Worker", () => {
    const config = cfConfig({ mode: "production", isPreview: false }).worker;
    expect(config.assets.runWorkerFirst).toEqual(
      expect.arrayContaining(["/favorites", "/favorites/*"]),
    );
    expect(wranglerConfig).toMatch(/"\/favorites", "\/favorites\/\*"/);
  });

  it("keeps the favorites migration after the initial schema for fresh state", () => {
    const migrations = readdirSync("migrations")
      .filter((name) => name.endsWith(".sql"))
      .sort();
    expect(migrations).toContain("0001_init.sql");
    expect(migrations).toContain("0002_favorites.sql");
    expect(migrations.indexOf("0002_favorites.sql")).toBeGreaterThan(
      migrations.indexOf("0001_init.sql"),
    );
  });
});
