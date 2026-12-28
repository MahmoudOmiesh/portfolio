import { notFound } from "@tanstack/react-router";

import { articleHead } from "@/seo";

import { projects } from "./projects";
import { jobs, type Story } from "./work";

export type CaseStudy = Story & {
  to: "/work/$slug" | "/projects/$slug";
  path: string;
  heading: string;
  details: string[];
  site?: string;
  description: string;
};

const caseStudy = (
  to: CaseStudy["to"],
  { slug, title, cover }: Story,
  about: Pick<CaseStudy, "heading" | "details" | "site" | "description">,
): CaseStudy => ({ to, slug, path: to.replace("$slug", slug), title, cover, ...about });

export const caseStudies = [
  ...jobs.flatMap((job) =>
    job.stories.map((story) =>
      caseStudy("/work/$slug", story, {
        heading: job.company,
        details: [job.role, job.location, job.period],
        site: job.site,
        description: story.description ?? job.description,
      }),
    ),
  ),
  ...projects.map((project) =>
    caseStudy("/projects/$slug", project, {
      heading: project.kind,
      details: [project.year],
      description: project.summary,
    }),
  ),
];

export function findCaseStudy(to: CaseStudy["to"], slug: string) {
  const study = caseStudies.find((study) => study.to === to && study.slug === slug);

  if (!study) throw notFound();

  return study;
}

export const caseStudyHead = (study: CaseStudy | undefined) => (study ? articleHead(study) : {});
