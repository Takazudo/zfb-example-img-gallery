import config from "../cloudflare.config.ts";

const mode = process.argv[2];
if (mode !== "preview" && mode !== "production") {
  throw new Error("Expected preview or production deployment mode");
}
const current = config({ mode, isPreview: mode === "preview" });
const id = current.worker.env.DB.id;
if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) {
  throw new Error("Expected a provisioned D1 database ID");
}
console.log(id);
