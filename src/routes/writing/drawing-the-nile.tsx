import { createFileRoute } from "@tanstack/react-router";

import { Article } from "@/components/article";
import { profile } from "@/content/profile";
import { nile } from "@/content/writing";
import * as content from "@/content/writing/drawing-the-nile.mdx";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/writing/drawing-the-nile")({
  head: () => pageHead(nile.path, `${nile.title} | ${profile.name}`, nile.description),
  component: NileArticle,
});

function NileArticle() {
  return <Article title={nile.title} content={content} details={<p>{nile.date}</p>} />;
}
