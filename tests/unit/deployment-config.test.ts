import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

import cfConfig from "../../cloudflare.config";

const wranglerConfig = readFileSync("wrangler.toml", "utf8");
const zfbConfig = readFileSync("zfb.config.ts", "utf8");

describe("production origin configuration", () => {
  it("keeps the canonical site on an active production-only custom domain", () => {
    const production = cfConfig({ mode: "production", isPreview: false }).worker;
    const preview = cfConfig({ mode: "preview", isPreview: true }).worker;
    const site = zfbConfig.match(/\bsite:\s*"([^"]+)"/);
    expect(site?.[1]).toBe(`https://${production.domains[0]}`);
    expect(preview.domains).toEqual([]);
    expect(preview.env.DB.id).not.toBe(production.env.DB.id);
    expect(preview.env.BUCKET.name).not.toBe(production.env.BUCKET.name);
  });

  it("routes both bare and child My Photos paths through the Worker", () => {
    const config = cfConfig({ mode: "production", isPreview: false }).worker;
    expect(config.assets.runWorkerFirst).toEqual(expect.arrayContaining(["/my-photos", "/my-photos/*"]));
    expect(wranglerConfig).toMatch(/"\/my-photos", "\/my-photos\/\*"/);
  });

  it("routes both bare and child Favorites paths through the Worker", () => {
    const config = cfConfig({ mode: "production", isPreview: false }).worker;
    expect(config.assets.runWorkerFirst).toEqual(expect.arrayContaining(["/favorites", "/favorites/*"]));
    expect(wranglerConfig).toMatch(/"\/favorites", "\/favorites\/\*"/);
  });

  it("keeps the favorites migration after the initial schema for fresh state", () => {
    const migrations = readdirSync("migrations").filter((name) => name.endsWith(".sql")).sort();
    expect(migrations).toContain("0001_init.sql");
    expect(migrations).toContain("0002_favorites.sql");
    expect(migrations.indexOf("0002_favorites.sql")).toBeGreaterThan(migrations.indexOf("0001_init.sql"));
  });
});
