import { createFileRoute } from "@tanstack/react-router";

import { Article } from "@/components/article";
import { monorepo } from "@/content/writing";
import * as content from "@/content/writing/monorepo-for-coding-agents.mdx";
import { articleHead } from "@/seo";

export const Route = createFileRoute("/writing/monorepo-for-coding-agents")({
  head: () => articleHead(monorepo),
  component: MonorepoArticle,
});

function MonorepoArticle() {
  return <Article title={monorepo.title} content={content} details={<p>{monorepo.date}</p>} />;
}
