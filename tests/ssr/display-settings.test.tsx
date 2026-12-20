import { renderToString } from "@takazudo/zfb/zudo-react/server";
import { describe, expect, it } from "vite-plus/test";
import { DisplaySettings } from "../../components/display-settings";

describe("DisplaySettings", () => {
  it("keeps stable island identity and withholds the no-JavaScript trigger", () => {
    expect(DisplaySettings.name).toBe("DisplaySettings");
    expect(DisplaySettings.displayName).toBe("DisplaySettings");
    const html = renderToString(<DisplaySettings />);
    expect(html).not.toContain('aria-haspopup="dialog"');
    expect(html).not.toMatch(/<button[^>]*>Display settings<\/button>/);
  });

  it("server-renders a labelled native dialog and labelled radio groups", () => {
    const html = renderToString(<DisplaySettings />);
    expect(html).toMatch(/^<dialog/);
    expect(html).toContain('aria-labelledby="display-settings-title"');
    expect(html).toContain('aria-describedby="display-settings-description"');
    expect(html).toContain('<h2 id="display-settings-title"');
    expect(html).toContain('<form method="dialog"');
    expect(html.match(/<fieldset/g)).toHaveLength(3);
    expect(html).toContain("<legend");
    expect(html).toContain(">Gallery layout</legend>");
    expect(html).toContain(">Thumbnail ratio</legend>");
    expect(html).toContain(">Thumbnail width</legend>");
    expect(html.match(/type="radio"/g)).toHaveLength(12);
    expect(html.match(/name="gallery-layout"/g)).toHaveLength(5);
    expect(html.match(/name="thumbnail-ratio"/g)).toHaveLength(4);
    expect(html.match(/name="thumbnail-width"/g)).toHaveLength(3);
    // zudo-react serializes model-derived `checked` after the authored attributes.
    expect(html).toMatch(/value="uniform"[^>]* checked>/);
    expect(html).toMatch(/value="square"[^>]* checked>/);
    expect(html).toMatch(/value="medium"[^>]* checked>/);
    expect(html.match(/ checked>/g)).toHaveLength(3);
  });

  it("renders every exact option label and minimum-sized interactive target", () => {
    const html = renderToString(<DisplaySettings />);
    for (const label of [
      "Original",
      "Portrait 3:4",
      "Square 1:1",
      "Landscape 4:3",
      "Small",
      "Medium",
      "Large",
      "Uniform",
      "Spotlight",
      "Editorial",
      "Justified",
      "Masonry",
    ])
      expect(html).toContain(label);
    expect(html.match(/min-h-\[2\.75rem\]/g)?.length).toBeGreaterThanOrEqual(13);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*value="close"/);
    expect(html).toContain(">Close</button>");
  });

  it("explains the active controls and keeps the modal usable in a short viewport", () => {
    const html = renderToString(<DisplaySettings />);
    expect(html).toContain('aria-describedby="gallery-layout-description"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Adjust thumbnail ratio and width below.");
    expect(html).toContain("max-h-[calc(100dvh_-_2rem)]");
    expect(html).toContain("overflow-hidden");
    expect(html).toContain("overflow-y-auto");
    expect(html).toContain("overscroll-contain");
    expect(html).toMatch(/overflow-y-auto[\s\S]*shrink-0[\s\S]*>Close<\/button>/);
  });
});
