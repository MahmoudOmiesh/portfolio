import mdx from "@mdx-js/rollup";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

import { highlight } from "./highlight";
import { remarkHeadings } from "./remark-headings";
import { profile } from "./src/content/profile";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  plugins: [
    {
      name: "fail-on-prerender-error",
      apply: "build",
      // Nitro logs rejected prerender tasks and lets the build exit 0.
      configResolved() {
        process.on("unhandledRejection", () => {
          process.exitCode = 1;
        });
      },
    },
    {
      enforce: "pre",
      ...mdx({
        remarkPlugins: [remarkHeadings],
        remarkRehypeOptions: {
          handlers: {
            code: (_, { value, lang, meta }) => ({
              type: "element",
              tagName: "CodeSnippet",
              properties: { source: value, lines: JSON.stringify(highlight(value, lang ?? "text")), filename: meta },
              children: [],
            }),
          },
        },
      }),
    },
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        // The crawler follows every same-origin href, including /resume.pdf; only HTML routes belong here.
        filter: ({ path }) => !/\.\w+$/.test(path),
        // React streams this marker in place of content that threw, and the page still answers 200.
        onSuccess: ({ page, html }) => {
          if (html.includes("<!--$!-->")) throw new Error(`${page.path} failed to render`);
        },
      },
      sitemap: { host: profile.url },
    }),
    nitro(),
    viteReact({ include: /\.(mdx|tsx?)$/ }),
  ],
});
