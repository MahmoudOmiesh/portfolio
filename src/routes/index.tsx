import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRightIcon, LayoutGridIcon, ListIcon, MailIcon } from "lucide-react";
import { useState } from "react";

import { NileScene } from "@/components/nile/nile-scene";
import { SocialLinks } from "@/components/social-links";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tile } from "@/components/work/tile";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { jobs } from "@/content/work";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("/", profile.meta.title, profile.meta.description),
  component: Home,
});

function Hero() {
  return (
    <header className="relative isolate h-[26rem] bg-[#ffdbbc] text-[#211932] has-[canvas[data-night]]:text-[#fff7df] sm:h-[clamp(23rem,36.67vw,39rem)]">
      <NileScene />
      <nav
        aria-label="Main"
        className="relative mx-auto flex w-fit items-center gap-5 pt-5 text-sm font-semibold lg:pt-7 sm:gap-9 sm:text-base [&_a]:py-2 [&_a:hover]:underline [&_a]:underline-offset-4"
      >
        <a href="#work">Work</a>
        <a href="#projects">Projects</a>
        <a href={profile.links.resume} target="_blank" rel="noreferrer" className="flex items-center gap-1">
          Résumé <ArrowUpRightIcon aria-hidden className="size-4" />
        </a>
      </nav>
      <div className="pointer-events-none absolute inset-x-0 top-[39%] -translate-y-1/2 text-center sm:top-[34%]">
        <h1 className="mx-auto text-[clamp(3rem,14.5vw,4.25rem)] leading-[0.98] font-[750] tracking-[-0.05em] [word-spacing:0.04em] text-balance max-sm:max-w-[6em] sm:text-[min(7vw,7.5rem)]">
          {profile.name}
        </h1>
        <p className="mt-3 text-xl font-medium tracking-tight sm:text-[clamp(1.25rem,1.75vw,1.875rem)]">
          {profile.role}
        </p>
      </div>
    </header>
  );
}

function Home() {
  const [compact, setCompact] = useState(false);

  return (
    <>
      <Hero />
      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <div className="mx-auto max-w-[39rem] py-10 text-center sm:py-11">
          <p className="text-lg leading-relaxed tracking-[-0.015em] text-balance sm:text-xl">{profile.about}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:gap-x-7">
            <a href={`mailto:${profile.email}`} className={buttonVariants({ size: "lg", className: "contact-link" })}>
              <MailIcon aria-hidden className="size-[1.125rem]" /> Email me
            </a>
            <SocialLinks labeled className="flex items-center gap-4 sm:gap-7" />
          </div>
        </div>

        <section aria-labelledby="work" className="mt-4">
          <div className="mb-7 flex items-center justify-between border-b border-dashed border-foreground/25 pb-4">
            <h2 id="work" className="section-title">
              <svg aria-hidden viewBox="0 0 18 16" className="size-[0.75em]" fill="currentColor">
                <path fill="#ffae73" d="M1 5h16v10H1z" />
                <path
                  fillRule="evenodd"
                  d="M6 0h6v1h1v2h4v1h1v11h-1v1H1v-1H0V4h1V3h4V1h1zm1 2v1h4V2zM2 5v3h6V7h2v1h6V5zm0 5v4h14v-4h-6v1H8v-1z"
                />
              </svg>
              Work
            </h2>
            <fieldset aria-label="Work layout" className="flex gap-1 rounded-xl bg-muted p-1">
              <Button
                size="icon"
                variant={compact ? "ghost" : "default"}
                aria-label="Gallery view"
                aria-pressed={!compact}
                onClick={() => setCompact(false)}
              >
                <LayoutGridIcon />
              </Button>
              <Button
                size="icon"
                variant={compact ? "default" : "ghost"}
                aria-label="List view"
                aria-pressed={compact}
                onClick={() => setCompact(true)}
              >
                <ListIcon />
              </Button>
            </fieldset>
          </div>
          <ol className={compact ? "divide-y" : "grid gap-x-8 gap-y-12 md:grid-cols-2 md:gap-y-16"}>
            {jobs.map((job, index) => (
              <Job key={job.company} job={job} compact={compact} first={index === 0} />
            ))}
          </ol>
        </section>
        <section aria-labelledby="projects" className="mt-20 sm:mt-24">
          <h2 id="projects" className="section-title mb-7 border-b border-dashed border-foreground/25 pb-4">
            <svg aria-hidden viewBox="0 0 18 16" className="size-[0.75em]" fill="currentColor">
              <path fill="#aa99ed" d="M1 2h6v2h10v10H1z" />
              <path fillRule="evenodd" d="M1 1h6v1h1v1h9v1h1v10h-1v1H1v-1H0V2h1zm1 2v3h14V5H7V4H6V3zm0 5v5h14V8z" />
            </svg>
            Projects
          </h2>
          <ul className="space-y-12">
            {projects.map((project) => (
              <li key={project.slug} className="grid gap-6 md:grid-cols-[1fr_1.55fr] md:gap-10">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">{project.kind}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{project.year}</p>
                  <p className="mt-3 max-w-sm leading-relaxed text-muted-foreground">{project.summary}</p>
                </div>
                <Tile to="/projects/$slug" {...project} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Job({ job, compact, first }: { job: (typeof jobs)[number]; compact: boolean; first: boolean }) {
  const multiple = !compact && job.stories.length > 1;

  return (
    <li
      className={
        compact
          ? "grid items-center gap-4 py-6 first:pt-0 md:grid-cols-2 md:gap-8"
          : multiple
            ? "md:col-span-2"
            : "flex flex-col"
      }
    >
      <div className={multiple ? "grid gap-3 md:grid-cols-2 md:gap-8" : "grid gap-3"}>
        <div>
          <h3 className="text-2xl font-bold tracking-tight">{job.company}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {job.role} <span className="mx-1">·</span> {job.period}
          </p>
        </div>
        {!compact && <p className="leading-relaxed text-muted-foreground">{job.description}</p>}
      </div>
      <div className={compact ? "divide-y" : multiple ? "mt-6 grid gap-8 md:grid-cols-2" : "mt-auto pt-6"}>
        {job.stories.map((story, storyIndex) => (
          <Tile
            key={story.slug}
            to="/work/$slug"
            {...story}
            compact={compact}
            loading={first && storyIndex === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
    </li>
  );
}
