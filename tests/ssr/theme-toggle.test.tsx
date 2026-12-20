import { renderToString } from "@takazudo/zfb/zudo-react/server";
import { describe, expect, it } from "vite-plus/test";
import { ThemeToggle } from "../../components/theme-toggle";

describe("ThemeToggle", () => {
  it("has stable island identity", () => {
    expect(ThemeToggle.name).toBe("ThemeToggle");
    expect(ThemeToggle.displayName).toBe("ThemeToggle");
  });

  it("renders deterministic accessible button markup", () => {
    const first = renderToString(<ThemeToggle />);
    const second = renderToString(<ThemeToggle />);
    expect(first).toBe(second);
    expect(first).toMatch(/^<button[^>]*type="button"/);
    expect(first).toContain('aria-label="Switch to dark mode"');
    expect(first).toContain("min-h-[2.75rem]");
    expect(first).toContain("min-w-[2.75rem]");
    expect(first).toContain("focus-visible:outline");
  });

  it("renders a decorative current-color icon", () => {
    const html = renderToString(<ThemeToggle />);
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toContain('stroke="currentColor"');
    expect(html).not.toMatch(/<svg[^>]*(?:aria-label|role)=/);
  });

  it("renders the shared light-mode glyph and matching tooltip", () => {
    const html = renderToString(<ThemeToggle />);
    expect(html).toContain('<circle cx="12" cy="12" r="4">');
    expect(html).toMatch(/<span[^>]*aria-hidden="true"[^>]*>Switch to dark mode<\/span>/);
  });
});
