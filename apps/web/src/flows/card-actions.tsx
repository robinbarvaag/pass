"use client";

import { Button } from "@autopass/ui";
import { useState, useSyncExternalStore } from "react";

export type CardActionsProps = {
  labels: { share: string; print: string; copied: string };
  /** Title for the share sheet, e.g. «Ferde kan hjelpe deg». */
  title: string;
};

const subscribe = () => () => {};

/**
 * «Del kortet» and «Skriv ut» under Ditt kort (Kort.dc.html). Progressive enhancement: both need
 * JavaScript, so the server renders nothing and the row appears once the page has hydrated.
 * The card's URL holds every answer (P4), so sharing the URL shares the card; nothing is stored.
 */
export function CardActions({ labels, title }: CardActionsProps) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [status, setStatus] = useState("");
  if (!hydrated) return null;

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // The user closed the share sheet: nothing to do.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus(labels.copied);
    } catch {
      setStatus(url);
    }
  }

  return (
    <div className="site-flow__card-actions">
      <div className="site-flow__card-buttons">
        <Button type="button" variant="secondary" onClick={share}>
          {labels.share}
        </Button>
        <Button type="button" variant="secondary" onClick={() => window.print()}>
          {labels.print}
        </Button>
      </div>
      <p className="site-flow__card-status" role="status">
        {status}
      </p>
    </div>
  );
}
