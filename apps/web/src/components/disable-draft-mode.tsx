"use client";

import { Button } from "@autopass/ui";
import { useIsPresentationTool } from "next-sanity/hooks";

// Hidden inside the Studio's Presentation tool, which has its own controls.
export function DisableDraftMode({ label }: { label: string }) {
  const isPresentationTool = useIsPresentationTool();
  if (isPresentationTool !== false) return null;
  return (
    <div className="site-draft-bar">
      <Button asChild variant="primary" data-size="sm">
        <a href="/api/draft-mode/disable">{label}</a>
      </Button>
    </div>
  );
}
