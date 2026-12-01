import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, studioBasePath } from "./env";

// Token-less on purpose: the read token is only given to defineLive (server) and draft mode.
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
  stega: { studioUrl: studioBasePath },
});
