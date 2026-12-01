import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { defineCliConfig } from "sanity/cli";

// Same root .env.local as Next. Loaded before the studio config reads process.env.
loadEnvConfig(path.resolve(process.cwd(), "../.."));

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? process.env.SANITY_DATASET;
// The studio config is evaluated in a worker that inherits process.env.
if (projectId) process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = projectId;
if (dataset) process.env.NEXT_PUBLIC_SANITY_DATASET = dataset;

export default defineCliConfig({
  api: { ...(projectId ? { projectId } : {}), ...(dataset ? { dataset } : {}) },
  deployment: { autoUpdates: false },
  schemaExtraction: {
    path: "../../packages/cms/schema.json",
    enforceRequiredFields: false,
  },
  typegen: {
    path: ["../../packages/cms/src/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
    schema: "../../packages/cms/schema.json",
    generates: "../../packages/cms/sanity.types.ts",
    overloadClientMethods: true,
  },
});
