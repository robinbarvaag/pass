// Dummy, non-secret values so env.ts can load in tests. Nothing here talks to Sanity.
process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ??= "test";
process.env.NEXT_PUBLIC_SANITY_DATASET ??= "test";
