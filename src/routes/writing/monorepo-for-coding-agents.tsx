import { createFileRoute } from "@tanstack/react-router";

import { Article } from "@/components/article";
import { profile } from "@/content/profile";
import { monorepo } from "@/content/writing";
import * as content from "@/content/writing/monorepo-for-coding-agents.mdx";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/writing/monorepo-for-coding-agents")({
  head: () => pageHead(monorepo.path, `${monorepo.title} | ${profile.name}`, monorepo.description),
  component: MonorepoArticle,
});

function MonorepoArticle() {
  return <Article title={monorepo.title} content={content} details={<p>{monorepo.date}</p>} />;
}
