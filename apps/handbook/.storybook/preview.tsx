import "@fontsource-variable/figtree";
import "@digdir/designsystemet-css";
import "@autopass/tokens/dist/signal.css";
import "@autopass/tokens/src/signal-profile.css";
import "@autopass/ui/ui.css";
import "./preview.css";
import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    layout: "padded",
    controls: { expanded: true },
    a11y: { test: "error" },
    options: {
      storySort: {
        order: ["Konsept", "Grunnmur", "Signal", "Komponenter", "Mønstre", "Skjermer", "Avvik"],
      },
    },
    viewport: {
      options: {
        mobil: { name: "Mobil 390", styles: { width: "390px", height: "844px" } },
        nettbrett: { name: "Nettbrett 820", styles: { width: "820px", height: "1180px" } },
        desktop: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" } },
      },
    },
  },
  decorators: [
    (Story) => (
      <div data-color-scheme="light" lang="nb" className="hb-root">
        <Story />
      </div>
    ),
  ],
};

export default preview;
