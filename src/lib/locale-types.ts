export const locales = [
  { code: "it-IT", flag: "it", label: "Italiano" },
  { code: "en-GB", flag: "gb", label: "English" },
  { code: "pl-PL", flag: "pl", label: "Polski" },
  { code: "de-DE", flag: "de", label: "Deutsch (beta)" },
  { code: "es-ES", flag: "es", label: "Español (beta)" },
  { code: "fr-FR", flag: "fr", label: "Français (beta)" },
  { code: "ro-RO", flag: "ro", label: "Română (beta)" },
  { code: "hu-HU", flag: "hu", label: "Magyar (beta)" },
] as const satisfies { code: string; flag: string; label: string }[];

export type Locale = (typeof locales)[number]["code"];

export const supportedLocaleCodes = locales.map((l) => l.code);

export function isLocale(locale: string): locale is Locale {
  return (supportedLocaleCodes as string[]).includes(locale);
}
