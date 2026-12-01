import type { ReactNode } from "react";

// Own root layout: no site CSS, SanityLive, VisualEditing or locale proxy in the Studio.
export default function StudioRootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="nb">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
