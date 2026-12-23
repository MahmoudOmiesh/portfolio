import { cn } from "cn";
import type { MDXComponents } from "mdx/types";

import { ExternalLink } from "@/components/external-link";
import { Screenshot } from "@/components/work/screenshot";

export const prose: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2
      tabIndex={-1}
      className="mt-16 mb-2 text-3xl font-extrabold tracking-tighter text-balance text-foreground outline-none"
      {...props}
    >
      {children}
    </h2>
  ),
  p: (props) => <p className="mt-5 text-pretty first:mt-0" {...props} />,
  ul: (props) => <ul className="mt-5 list-disc space-y-2.5 pl-5 marker:text-brand" {...props} />,
  ol: (props) => <ol className="mt-5 list-decimal space-y-2.5 pl-5 marker:text-brand marker:normal-nums" {...props} />,
  li: ({ className, ...props }) => <li className={cn("pl-1 [&>ol]:mt-2.5", className)} {...props} />,
  strong: (props) => <strong className="font-bold text-foreground" {...props} />,
  code: (props) => (
    <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-base text-foreground" {...props} />
  ),
  a: (props) => <ExternalLink className="link text-foreground" {...props} />,
  Screenshot,
};
