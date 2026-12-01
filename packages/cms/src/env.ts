// No npm imports: safe in client bundles, the Studio, scripts and the Sanity CLI.
// Next inlines NEXT_PUBLIC_* only when read with a literal property path.

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Mangler miljøvariabel ${name}. Legg den i .env.local i rotmappen.`);
  }
  return value;
}

// NEXT_PUBLIC_* reaches the browser (next.config maps SANITY_* to it). SANITY_* is the fallback
// for the CLI and scripts. Neither is secret.
export const projectId = required(
  "NEXT_PUBLIC_SANITY_PROJECT_ID / SANITY_PROJECT_ID",
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_PROJECT_ID,
);
export const dataset = required(
  "NEXT_PUBLIC_SANITY_DATASET / SANITY_DATASET",
  process.env.NEXT_PUBLIC_SANITY_DATASET ?? process.env.SANITY_DATASET,
);
export const apiVersion = "2026-11-01";
export const studioBasePath = "/studio";
