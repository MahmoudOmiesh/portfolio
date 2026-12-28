import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRightIcon, FileTextIcon } from "lucide-react";

import { ExternalLink } from "@/components/external-link";
import { NileScene } from "@/components/nile/nile-scene";
import { SocialLinks } from "@/components/social-links";
import { buttonVariants } from "@/components/ui/button";
import { useSectionClick } from "@/components/work/section-nav";
import { Tile } from "@/components/work/tile";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { jobs } from "@/content/work";
import { monorepo, nile } from "@/content/writing";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("/", profile.meta.title, profile.meta.description),
  component: Home,
});

function Hero() {
  const onSectionClick = useSectionClick();

  return (
    <header className="nile-hero relative isolate flex min-h-[max(34rem,100svh)] flex-col max-sm:min-h-[max(33rem,100svh-1rem)]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 max-[22rem]:gap-x-2 px-[4vw] pt-[clamp(0.5rem,2.5svh,2.5rem)] text-sm font-semibold sm:text-base">
        <NileScene />
        <nav
          aria-label="Main"
          className="flex flex-wrap gap-x-4 max-[22rem]:gap-x-2 sm:gap-x-9 [&_a]:py-3 [&_a]:underline-offset-4"
        >
          {["Work", "Projects", "Writing"].map((label) => {
            const id = label.toLowerCase();

            return (
              <a key={id} href={`#${id}`} onClick={(event) => onSectionClick(event, id)}>
                {label}
              </a>
            );
          })}
        </nav>
      </div>
      <div className="mx-auto my-auto px-4 pt-3 text-center">
        <h1 className="mx-auto motion-safe:animate-hero-enter text-[clamp(2rem,10.3vw,3rem)] leading-[1.06] font-[690] tracking-[-0.048em] text-balance sm:text-[clamp(2.875rem,min(5.5vw,7.2svh),4.25rem)]">
          {profile.name}
        </h1>
        <p className="mt-1.5 motion-safe:animate-hero-enter text-lg leading-tight font-[550] tracking-tight motion-safe:[animation-delay:60ms] sm:text-[1.3125rem]">
          {profile.role}
        </p>
        <div className="hero-actions mt-[clamp(0.75rem,2svh,1.375rem)] flex motion-safe:animate-hero-enter flex-wrap items-center justify-center gap-x-4 motion-safe:[animation-delay:150ms] sm:gap-x-7">
          <ExternalLink
            href={profile.links.resume}
            className={buttonVariants({ size: "lg", className: "contact-link shadow-sm" })}
          >
            <FileTextIcon aria-hidden className="size-[1.125rem]" /> Résumé
          </ExternalLink>
          <SocialLinks />
        </div>
      </div>
    </header>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <section aria-labelledby="work" className="pt-24">
          <SectionTitle id="work">
            <svg aria-hidden viewBox="0 0 18 16" className="size-[0.75em]" fill="currentColor">
              <path fill="#ffae73" d="M1 5h16v10H1z" />
              <path
                fillRule="evenodd"
                d="M6 0h6v1h1v2h4v1h1v11h-1v1H1v-1H0V4h1V3h4V1h1zm1 2v1h4V2zM2 5v3h6V7h2v1h6V5zm0 5v4h14v-4h-6v1H8v-1z"
              />
            </svg>
            Work
          </SectionTitle>
          <ol className="flex flex-col gap-16 md:gap-24">
            {jobs.map((job, jobIndex) => (
              <Row
                key={`${job.company} ${job.period}`}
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
          <SectionTitle id="projects">
            <svg aria-hidden viewBox="0 0 18 16" className="size-[0.75em]" fill="currentColor">
              <path fill="#aa99ed" d="M1 2h6v2h10v10H1z" />
              <path fillRule="evenodd" d="M1 1h6v1h1v1h9v1h1v10h-1v1H1v-1H0V2h1zm1 2v3h14V5H7V4H6V3zm0 5v5h14V8z" />
            </svg>
            Projects
          </SectionTitle>
          <ul className="flex flex-col gap-16 md:gap-24">
            {projects.map((project) => (
              <Row key={project.slug} heading={project.kind} details={[project.year]} description={project.summary}>
                <Tile to="/projects/$slug" {...project} />
              </Row>
            ))}
          </ul>
        </section>
        <section aria-labelledby="writing" className="mt-20 sm:mt-24">
          <SectionTitle id="writing">
            <svg aria-hidden viewBox="0 0 18 16" className="size-[0.75em]" fill="currentColor">
              <path fill="#8fc7a6" d="M3 1h12v14H3z" />
              <path
                fillRule="evenodd"
                d="M3 0h12v1h1v14h-1v1H3v-1H2V1h1zm1 2v12h10V2zm2 2h6v2H6zm0 3h6v2H6zm0 3h4v2H6z"
              />
            </svg>
            Writing
          </SectionTitle>
          <div className="grid gap-9">
            {[nile, monorepo].map((post) => (
              <Link
                key={post.path}
                to={post.path}
                className="group grid gap-2 rounded-sm focus-visible:outline-offset-6 md:grid-cols-3 md:gap-8"
              >
                <p className="text-sm text-muted-foreground md:pt-1.5">{post.date}</p>
                <div className="md:col-span-2">
                  <h3 className="flex items-center justify-between gap-3 text-xl font-semibold tracking-tight text-balance transition-colors group-hover:text-brand group-focus-visible:text-brand sm:text-2xl">
                    {post.title}
                    <ArrowRightIcon aria-hidden className="size-5 shrink-0" />
                  </h3>
                  <p className="mt-2 leading-relaxed text-pretty text-muted-foreground">{post.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      tabIndex={-1}
      className="mb-8 flex items-center gap-3 text-4xl font-bold tracking-[-0.045em] outline-none sm:text-[2.625rem]"
    >
      {children}
    </h2>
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
      <div className="md:sticky md:top-8 md:self-start">
        <h3 className="text-2xl font-bold tracking-tight">{heading}</h3>
        <div className="mt-1 text-sm text-muted-foreground tabular-nums">
          {details.map((detail) => (
            <p key={detail}>{detail}</p>
          ))}
        </div>
        <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-10 md:col-span-2">{children}</div>
    </li>
  );
}
