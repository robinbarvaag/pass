// Example content for stories only (facts from content/autopass-no, fetched 2026-12-01).
// Logos are served by Storybook from docs/concept/brand at /brand.
import type { InvoiceSender } from "./invoice-sender-picker";

export const brand = {
  autopass: "/brand/autopass-logo.svg",
  fjellinjen: "/brand/bps/fjellinjen.png",
  vegfinans: "/brand/bps/vegfinans.png",
  ferde: "/brand/bps/ferde.png",
  vegamot: "/brand/bps/vegamot.png",
  bpsnord: "/brand/bps/bpsnord.png",
} as const;

export const bpsSenders: InvoiceSender[] = [
  { id: "fjellinjen", name: "Fjellinjen", kind: "bps", logo: brand.fjellinjen },
  { id: "vegfinans", name: "Vegfinans", kind: "bps", logo: brand.vegfinans },
  { id: "ferde", name: "Ferde", kind: "bps", logo: brand.ferde },
  { id: "vegamot", name: "Vegamot", kind: "bps", logo: brand.vegamot },
  { id: "bpsnord", name: "Bompengeselskap Nord", kind: "bps", logo: brand.bpsnord },
];

export const issuerSenders: InvoiceSender[] = [
  { id: "flyt", name: "Flyt", kind: "issuer" },
  { id: "autosync", name: "AutoSync", kind: "issuer" },
  { id: "skyttelpass", name: "SkyttelPASS", kind: "issuer" },
  { id: "tolltickets", name: "Tolltickets", kind: "issuer" },
  { id: "oresundpay", name: "ØresundPay", kind: "issuer" },
  { id: "brobizz", name: "BroBizz", kind: "issuer" },
  { id: "ayvens", name: "Ayvens", kind: "issuer" },
];

export const foreignSenders: InvoiceSender[] = [
  { id: "epass24", name: "Epass24", kind: "foreign" },
];

export const lovdataParkering = {
  href: "https://lovdata.no/dokument/SF/forskrift/2016-03-18-264",
  label: "Forskrift om parkeringstillatelse for forflytningshemmede",
};

export const autopassFritak = {
  href: "https://www.autopass.no/no/kunde/fritak/",
  label: "autopass.no: Fritak",
};
