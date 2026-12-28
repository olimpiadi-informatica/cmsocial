import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  output: "standalone",
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  productionBrowserSourceMaps: true,
  trailingSlash: false,
  async redirects() {
    return [
      {
        source: "/overview",
        destination: "/",
        permanent: false,
      },
      {
        source: "/task/:name/statement",
        destination: "/task/:name",
        permanent: false,
      },
      {
        source: "/user/:username/profile",
        destination: "/user/:username",
        permanent: false,
      },
      {
        source: "/user/:username/edit(.*)",
        destination: "/settings/profile",
        permanent: false,
      },
      {
        source: "/settings/school",
        destination: "/settings/profile",
        permanent: false,
      },
      {
        source: "/settings/password",
        destination: "/settings/account",
        permanent: false,
      },
      {
        source: "/settings/social",
        destination: "/settings/account",
        permanent: false,
      },
      {
        source: "/(wp-|\.git|\.env)(.*)",
        destination: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        permanent: true,
      },
      {
        source: "/(.*)",
        has: [
          {
            type: "header",
            key: "referer",
            value: "https://training.olinfo.it/wp-admin/",
          },
        ],
        destination: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        permanent: true,
      },
      {
        source: "/(.*)",
        has: [
          {
            type: "header",
            key: "next-action",
            value: "x",
          },
        ],
        destination: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        permanent: true,
      },
    ];
  },
  turbopack: {
    resolveAlias: {
      // Use the legacy build of pdf.js: it is transpiled and ships polyfills for
      // the newer JS APIs used by the default build, which are missing on older
      // mobile browsers.
      "pdfjs-dist": "pdfjs-dist/legacy/build/pdf.mjs",
    },
    rules: {
      "*.po": {
        loaders: ["@lingui/loader"],
        as: "*.js",
      }
    }
  },
  outputFileTracingIncludes: {
    "/**": ["node_modules/@swc/helpers/**/*"],
    "/files/task-preview/*": [
      "node_modules/@napi-rs/canvas*/**/*",
      "node_modules/.pnpm/@napi-rs+canvas*/**/*",
      "node_modules/pdfjs-dist/**/*",
      "node_modules/.pnpm/pdfjs-dist*/**/*",
    ],
  },
  serverExternalPackages: ["@napi-rs/canvas", "unpdf"],
  reactCompiler: true,
  experimental: {
    swcPlugins: [["@lingui/swc-plugin", {}]],
    turbopackRustReactCompiler: true,
  },
};

export default createMDX({ extension: /\.mdx?$/ })(nextConfig);
