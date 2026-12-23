import { FileTextIcon, createLucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { profile } from "@/content/profile";

// Lucide v1 dropped brand icons. These are its last outline versions, so the stroke matches the others.
const GithubIcon = createLucideIcon("github", [
  [
    "path",
    {
      d: "M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",
    },
  ],
  ["path", { d: "M9 18c-4.51 2-5-2-7-2" }],
]);

const LinkedinIcon = createLucideIcon("linkedin", [
  ["path", { d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" }],
  ["rect", { width: "4", height: "12", x: "2", y: "9" }],
  ["circle", { cx: "4", cy: "4", r: "2" }],
]);

const socials = [
  { label: "GitHub", href: profile.links.github, Icon: GithubIcon },
  { label: "LinkedIn", href: profile.links.linkedin, Icon: LinkedinIcon },
];

const links = [...socials, { label: "Résumé", href: profile.links.resume, Icon: FileTextIcon }];

export function SocialLinks({ className, labeled = false }: { className?: string; labeled?: boolean }) {
  if (labeled)
    return (
      <ul className={className}>
        {socials.map(({ label, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-2 py-3 text-[0.9375rem] font-semibold underline-offset-4 hover:underline"
            >
              <Icon aria-hidden className="size-[1.125rem]" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    );

  return (
    <TooltipProvider delay={200}>
      <ul className={className}>
        {links.map(({ label, href, Icon }) => (
          <li key={label}>
            <Tooltip>
              <TooltipTrigger
                render={<a href={href} target="_blank" rel="noreferrer noopener" aria-label={label} />}
                className={buttonVariants({ variant: "ghost", size: "icon", className: "pointer-coarse:size-11" })}
              >
                <Icon aria-hidden />
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ul>
    </TooltipProvider>
  );
}
