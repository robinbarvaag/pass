import "server-only";
import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "./client";
import { readToken } from "./token";

// apps/web re-exports this as the GET handler of /api/draft-mode/enable.
export const { GET: enableDraftMode } = defineEnableDraftMode({
  client: client.withConfig({ token: readToken }),
});
