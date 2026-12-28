type Cover = {
  src: string;
  width: number;
  height: number;
  phone?: { zoom: number; origin: string };
};

export type Story = {
  slug: string;
  title: string;
  cover: Cover;
};

type Job = {
  company: string;
  role: string;
  location: string;
  period: string;
  site?: string;
  description: string;
  stories: (Story & { description?: string })[];
};

export const jobs: Job[] = [
  {
    company: "FirstImpact Med",
    role: "Software Engineer",
    location: "Remote, USA",
    period: "Mar 2026 to present",
    site: "https://firstimpactmed.com/",
    description:
      "I'm one of two main developers on a live platform where injury patients go from an AI intake to a signed report in a few hours. I also built the AI tool the clinic uses to check doctors' notes.",
    stories: [
      {
        slug: "firstimpact",
        title: "The FirstImpact platform",
        description: "Online medical intake for people hurt in accidents.",
        cover: {
          src: "/firstimpact/intake.webp",
          width: 2420,
          height: 1688,
          phone: { zoom: 1.5, origin: "0% 0%" },
        },
      },
      {
        slug: "firstimpact-review-tool",
        title: "The note review tool",
        description: "A way for medical assistants and doctors to check visit notes together.",
        cover: {
          src: "/firstimpact/doctor-review.webp",
          width: 2140,
          height: 1330,
          phone: { zoom: 2.5, origin: "0% 18%" },
        },
      },
    ],
  },
  {
    company: "Logibytes",
    role: "Part-time Software Engineer",
    location: "Remote, Saudi Arabia",
    period: "Feb 2026 to present",
    site: "https://logibytes.sa/en/",
    description:
      "I built the fleet portal from scratch. Dispatchers use it every day to assign pickups, track 60 trucks and spot delays. It works in Arabic and English.",
    stories: [
      {
        slug: "logibytes",
        title: "The fleet portal",
        cover: { src: "/logibytes/dispatch.webp", width: 2208, height: 1380 },
      },
    ],
  },
  {
    company: "Sputnik Academy",
    role: "Software Engineering Intern",
    location: "Remote, Egypt",
    period: "Mar to Aug 2025",
    description:
      "I built the checkout and course player for a site where kids learn about space through video lessons and game kits.",
    stories: [
      {
        slug: "sputnik",
        title: "The Sputnik Academy platform",
        cover: {
          src: "/sputnik/course-preview.webp",
          width: 2016,
          height: 2092,
        },
      },
    ],
  },
];
