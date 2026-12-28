import olinfoPresets from "@olinfo/tailwind";

const legacyTheme = {
  "color-scheme": "light",
  primary: "#337ab7",
  "primary-content": "#ffffff",
  secondary: "#5bc0de",
  "secondary-content": "#ffffff",
  accent: "#5bc0de",
  "accent-content": "#ffffff",
  neutral: "#222222",
  "neutral-content": "#ffffff",
  "base-100": "#ffffff",
  "base-200": "#f5f5f5",
  "base-300": "#e7e7e7",
  "base-content": "#333333",
  info: "#5bc0de",
  "info-content": "#ffffff",
  success: "#5cb85c",
  "success-content": "#ffffff",
  warning: "#f0ad4e",
  "warning-content": "#ffffff",
  error: "#d9534f",
  "error-content": "#ffffff",
  "--rounded-box": "4px",
  "--rounded-btn": "4px",
  "--rounded-badge": "4px",
  "--animation-btn": "0.15s",
  "--animation-input": "0.15s",
  "--btn-focus-scale": "1",
  "--border-btn": "1px",
  "--tab-border": "1px",
  "--tab-radius": "4px",
};

/** @type {import("tailwindcss").Config} */
export default {
  presets: [olinfoPresets],
  darkMode: [
    "variant",
    [
      'html[data-theme="dark"] &',
      '@media (prefers-color-scheme: dark) { html[data-theme="system"] & }',
    ],
  ],
  content: [
    "./src/**/*.{js,mjs,ts,tsx,mdx}",
    "./node_modules/@olinfo/react-components/dist/**/*.js",
  ],
  daisyui: {
    ...olinfoPresets.daisyui,
    // "dark" must remain the second theme: daisyUI uses it for the
    // prefers-color-scheme fallback on :root, which resolves data-theme="system".
    themes: [...olinfoPresets.daisyui.themes, { legacy: legacyTheme }],
  },
};
