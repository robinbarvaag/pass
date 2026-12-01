import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const THEMES = ["vegskilt", "landskap", "kvittering"] as const;
const SCHEMES = {
  light: ':root, [data-color-scheme="light"] {',
  dark: '[data-color-scheme="dark"] {',
} as const;

function block(css: string, opener: string): Map<string, string> {
  const start = css.indexOf(opener);
  if (start < 0) throw new Error(`Missing block ${opener}`);
  const body = css.slice(start + opener.length, css.indexOf("}", start));
  const vars = new Map<string, string>();
  for (const m of body.matchAll(/--ds-color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    if (m[1] && m[2]) vars.set(m[1], m[2]);
  }
  return vars;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const colorNames = (vars: Map<string, string>) =>
  [
    ...new Set(
      [...vars.keys()].map((k) => k.replace(/-(base|text|background|surface|border)-.*$/, "")),
    ),
  ].filter((n) => vars.has(`${n}-base-default`));

describe.each(THEMES)("theme %s", (theme) => {
  const css = readFileSync(new URL(`../dist/${theme}.css`, import.meta.url), "utf8");

  describe.each(Object.entries(SCHEMES))("%s", (_scheme, opener) => {
    const vars = block(css, opener);
    const get = (k: string) => {
      const v = vars.get(k);
      if (!v) throw new Error(`Missing --ds-color-${k}`);
      return v;
    };
    const page = get("neutral-background-default");

    it.each(colorNames(vars))("%s meets WCAG 2.1 AA", (name) => {
      expect(
        contrast(get(`${name}-base-contrast-default`), get(`${name}-base-default`)),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(get(`${name}-text-default`), get(`${name}-background-default`)),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(get(`${name}-text-subtle`), get(`${name}-background-default`)),
      ).toBeGreaterThanOrEqual(4.5);
      expect(contrast(get(`${name}-border-strong`), page)).toBeGreaterThanOrEqual(3);
    });
  });
});
