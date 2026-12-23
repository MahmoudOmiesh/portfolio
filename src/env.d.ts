declare const __BUILD_YEAR__: number;

declare module "*.mdx" {
  export const headings: import("../remark-headings").Heading[];
}
