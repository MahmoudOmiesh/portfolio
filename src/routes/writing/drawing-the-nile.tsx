import { createFileRoute } from "@tanstack/react-router";

import { Article } from "@/components/article";
import { nile } from "@/content/writing";
import * as content from "@/content/writing/drawing-the-nile.mdx";
import { articleHead } from "@/seo";

export const Route = createFileRoute("/writing/drawing-the-nile")({
  head: () => articleHead(nile),
  component: NileArticle,
});

function NileArticle() {
  return <Article title={nile.title} content={content} details={<p>{nile.date}</p>} />;
}
