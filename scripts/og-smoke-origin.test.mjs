import assert from "node:assert/strict";
import test from "node:test";
import { assertOgImageOrigin, RetryableSmokeError } from "./og-smoke-origin.mjs";

const current = "https://zfb-example-img-gallery.zudolab.dev";
const previous = "https://zfb-example-img-gallery.takazudomodular.com";
const preview = "https://example-preview.workers.dev";
const path = "/og/v2/1.jpg";

test("accepts only the expected image origin", () => {
  assert.doesNotThrow(() => assertOgImageOrigin(current + path, current));
  assert.doesNotThrow(() => assertOgImageOrigin(preview + path, preview));
});

test("treats the exact former production origin as a retryable cutover mismatch, not a pass", () => {
  assert.throws(() => assertOgImageOrigin(previous + path, current), RetryableSmokeError);
});

test("other origins and preview mismatches are immediate failures", () => {
  for (const [image, target] of [
    [preview + path, current],
    [previous + path, preview],
    [previous + ":444" + path, current],
  ]) {
    assert.throws(() => assertOgImageOrigin(image, target), (error) =>
      error instanceof Error && !(error instanceof RetryableSmokeError));
  }
});
