import { buildTheme } from "@sanity/themer";

// Logo navy as accent. Dark mode gets a lighter tint so focus rings and links keep contrast.
export const theme = buildTheme({
  light: { accent: "#253672" },
  dark: { accent: "#8fa2e6" },
});
