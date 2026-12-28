import { Article, type ArticleContent } from "@/components/article";
import { ExternalLink } from "@/components/external-link";
import { Separator } from "@/components/ui/separator";
import { Tile } from "@/components/work/tile";
import { caseStudies, type CaseStudy } from "@/content/case-studies";

const articles = import.meta.glob<ArticleContent>("/src/content/{work,projects}/*.mdx", { eager: true });

export function StoryArticle({ study: { slug, path, title, heading, details, site } }: { study: CaseStudy }) {
  const next = caseStudies[(caseStudies.findIndex((study) => study.path === path) + 1) % caseStudies.length];

  return (
    <Article
      key={path}
      title={title}
      slug={slug}
      content={articles[`/src/content${path}.mdx`]}
      details={
        <>
          <p className="text-lg font-bold text-foreground">{heading}</p>
          {details.map((detail) => (
            <p key={detail}>{detail}</p>
          ))}
          {site && (
            <ExternalLink href={site} className="link text-foreground">
              {new URL(site).hostname}
            </ExternalLink>
          )}
        </>
      }
      footer={
        <>
          <Separator className="mt-24" />
          <nav aria-label="Next case study" className="next-study grid gap-6 pt-10 md:grid-cols-3 md:gap-8">
            <p className="font-pixel text-2xl font-medium">Next</p>
            <div className="md:col-span-2">
              <Tile {...next} />
            </div>
          </nav>
        </>
      }
    />
  );
}
