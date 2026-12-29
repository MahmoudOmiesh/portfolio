import { createFileRoute } from "@tanstack/react-router";

import { Article } from "@/components/article";
import { backspace } from "@/content/writing";
import * as content from "@/content/writing/backspace.mdx";
import { articleHead } from "@/seo";

export const Route = createFileRoute("/writing/backspace")({
  head: () => articleHead(backspace),
  component: BackspaceArticle,
});

function BackspaceArticle() {
  return <Article title={backspace.title} content={content} details={<p>{backspace.date}</p>} />;
}
