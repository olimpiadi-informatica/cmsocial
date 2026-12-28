export const themes = ["system", "light", "dark", "legacy"] as const;

export type Theme = (typeof themes)[number];

export const defaultTheme: Theme = "system";

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (themes as readonly string[]).includes(value);
}

export function getTheme(value?: string | null): Theme {
  return isTheme(value) ? value : defaultTheme;
}
