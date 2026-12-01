import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { MenuIcon } from "@sanity/icons/Menu";
import { defineSingleton } from "sanity";

// Fixed document ids. The seed writes to the same ids.
export const SINGLETONS = {
  home: defineSingleton({
    id: "home",
    documentId: "home",
    schemaType: "home",
    title: "Forside",
    icon: HomeIcon,
  }),
  navigation: defineSingleton({
    id: "navigation",
    documentId: "navigation",
    schemaType: "navigation",
    title: "Meny og bunntekst",
    icon: MenuIcon,
  }),
  settings: defineSingleton({
    id: "settings",
    documentId: "settings",
    schemaType: "settings",
    title: "Nettstedsinnstillinger",
    icon: CogIcon,
  }),
};

export const singletons = Object.values(SINGLETONS);
