import type { Cover } from "./work";

type Project = {
  slug: string;
  title: string;
  kind: string;
  year: string;
  summary: string;
  cover: Cover;
};

export const projects: Project[] = [
  {
    slug: "figdriver",
    title: "figdriver",
    kind: "Open source",
    year: "2026",
    summary: "A command-line tool for coding agents to edit Figma files and rebuild web pages in Figma",
    cover: { src: "/figdriver/figma.webp", width: 2880, height: 1800, phone: { zoom: 1.6, origin: "58% 56%" } },
  },
  {
    slug: "inscribe",
    title: "Inscribe",
    kind: "Personal project",
    year: "2025",
    summary: "A local-first note-taking app, with a custom text editor",
    cover: { src: "/inscribe/cover.webp", width: 2220, height: 1388, phone: { zoom: 1.4, origin: "88% 30%" } },
  },
];
