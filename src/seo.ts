import { profile } from "@/content/profile";

export function pageHead(path: string, title: string, description: string) {
  const url = `${profile.url}${path}`;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export const articleHead = ({ path, title, description }: { path: string; title: string; description: string }) =>
  pageHead(path, `${title} | ${profile.name}`, description);
