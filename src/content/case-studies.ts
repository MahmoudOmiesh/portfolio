import { notFound } from "@tanstack/react-router";

import { profile } from "@/content/profile";
import { pageHead } from "@/seo";

import { projects } from "./projects";
import { jobs, type Cover } from "./work";

export type CaseStudy = {
  to: "/work/$slug" | "/projects/$slug";
  slug: string;
  path: string;
  title: string;
  cover: Cover;
  heading: string;
  details: string[];
  site?: string;
  description: string;
};

const caseStudy = (
  to: CaseStudy["to"],
  { slug, title, cover }: Pick<CaseStudy, "slug" | "title" | "cover">,
  about: Pick<CaseStudy, "heading" | "details" | "site" | "description">,
): CaseStudy => ({ to, slug, path: to.replace("$slug", slug), title, cover, ...about });

export const caseStudies = [
  ...jobs.flatMap((job) =>
    job.stories.map((story) =>
      caseStudy("/work/$slug", story, {
        heading: job.company,
        details: [job.role, job.location, job.period],
        site: job.site,
        description: job.description,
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

export const caseStudyHead = (study: CaseStudy | undefined) =>
  study ? pageHead(study.path, `${study.title} | ${profile.name}`, study.description) : {};
