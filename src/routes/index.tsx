import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRightIcon, FileTextIcon } from "lucide-react";

import { NileScene } from "@/components/nile/nile-scene";
import { SocialLinks } from "@/components/social-links";
import { buttonVariants } from "@/components/ui/button";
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
  return (
    <>
      <Hero />
      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <div className="mx-auto max-w-[39rem] py-10 text-center sm:py-11">
          <p className="text-lg leading-relaxed tracking-[-0.015em] text-balance sm:text-xl">{profile.about}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:gap-x-7">
            <a
              href={profile.links.resume}
              target="_blank"
              rel="noreferrer noopener"
              className={buttonVariants({ size: "lg", className: "contact-link" })}
            >
              <FileTextIcon aria-hidden className="size-[1.125rem]" /> Résumé
            </a>
            <SocialLinks labeled className="flex items-center gap-4 sm:gap-7" />
          </div>
        </div>

        <section aria-labelledby="work" className="mt-4">
          <h2 id="work" className="section-title mb-7 border-b border-dashed border-foreground/25 pb-4">
            <svg aria-hidden viewBox="0 0 18 16" className="size-[0.75em]" fill="currentColor">
              <path fill="#ffae73" d="M1 5h16v10H1z" />
              <path
                fillRule="evenodd"
                d="M6 0h6v1h1v2h4v1h1v11h-1v1H1v-1H0V4h1V3h4V1h1zm1 2v1h4V2zM2 5v3h6V7h2v1h6V5zm0 5v4h14v-4h-6v1H8v-1z"
              />
            </svg>
            Work
          </h2>
          <ol className="flex flex-col gap-16 md:gap-24">
            {jobs.map((job, jobIndex) => (
              <Row
                key={job.company}
                heading={job.company}
                details={[job.role, job.period]}
                description={job.description}
              >
                {job.stories.map((story, storyIndex) => (
                  <Tile
                    key={story.slug}
                    to="/work/$slug"
                    {...story}
                    loading={jobIndex === 0 && storyIndex === 0 ? "eager" : "lazy"}
                  />
                ))}
              </Row>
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
          <ul className="flex flex-col gap-16 md:gap-24">
            {projects.map((project) => (
              <Row key={project.slug} heading={project.kind} details={[project.year]} description={project.summary}>
                <Tile to="/projects/$slug" {...project} />
              </Row>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Row({
  heading,
  details,
  description,
  children,
}: {
  heading: string;
  details: string[];
  description: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-4 md:grid-cols-3 md:gap-8">
      <div>
        <h3 className="text-2xl font-bold tracking-tight">{heading}</h3>
        <div className="mt-1 text-sm text-muted-foreground tabular-nums">
          {details.map((detail) => (
            <p key={detail}>{detail}</p>
          ))}
        </div>
        <p className="mt-4 leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-10 md:col-span-2">{children}</div>
    </li>
  );
}
