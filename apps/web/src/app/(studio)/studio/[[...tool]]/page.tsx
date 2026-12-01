import { studioConfig } from "@autopass/cms/studio";
import { NextStudio } from "next-sanity/studio";

// noindex + viewport-fit. No route segment config: with cacheComponents the page prerenders itself.
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={studioConfig} />;
}
