export class RetryableSmokeError extends Error {}

const PRODUCTION = "https://zfb-example-img-gallery.zudolab.dev";
const LEGACY = "https://zfb-example-img-gallery.takazudomodular.com";

export function assertOgImageOrigin(image, target) {
  const imageOrigin = new URL(image).origin;
  const targetOrigin = new URL(target).origin;
  if (imageOrigin === targetOrigin) return;

  const message = `og:image origin does not match production: ${image}`;
  // A request can still see the previous deployment immediately after the
  // custom-domain cutover. Retry only the known legacy origin and only when
  // checking the new canonical host. The caller's normal retry budget still
  // fails if the old origin never clears.
  if (targetOrigin === PRODUCTION && imageOrigin === LEGACY) {
    throw new RetryableSmokeError(message);
  }
  throw new Error(message);
}
