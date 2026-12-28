import schibstedGrotesk from "@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2?url";
import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { profile } from "@/content/profile";

import ogImage from "../assets/opengraph-image.png?url";
import appCss from "../styles.css?url";

const { title, description } = profile.meta;

export const Route = createRootRoute({
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "color-scheme", content: "light dark" },
      { title: match._notFound ? `404 | ${profile.name}` : title },
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: profile.name },
      { property: "og:image", content: `${profile.url}${ogImage}` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preload", as: "font", type: "font/woff2", href: schibstedGrotesk, crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootDocument,
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
  notFoundComponent: () => <Fallback heading="404" text="looks like you're lost" action="Take me home" />,
  errorComponent: () => (
    <Layout>
      <Fallback heading="Error" text="Something went wrong" action="Go Home" />
    </Layout>
  ),
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        {/* head() keeps only one meta per name, which would drop a scheme. */}
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fffcf6" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#121329" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const main = useRef<HTMLElement>(null);

  useEffect(
    () =>
      router.subscribe("onRendered", ({ fromLocation, pathChanged }) => {
        if (fromLocation && pathChanged) main.current?.focus({ preventScroll: true });
      }),
    [router],
  );

  useEffect(() => {
    // After a deploy, an open tab asks for stylesheets that are gone. Ignoring that lets the script import fail too, and the router reloads the page for a missing script.
    function ignoreMissingStyles(event: VitePreloadErrorEvent) {
      if (event.payload.message.startsWith("Unable to preload CSS")) event.preventDefault();
    }

    window.addEventListener("vite:preloadError", ignoreMissingStyles);

    return () => window.removeEventListener("vite:preloadError", ignoreMissingStyles);
  }, []);

  return (
    <div className="flex min-h-svh flex-col">
      <main ref={main} tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

function Fallback({ heading, text, action }: { heading: string; text: string; action: string }) {
  return (
    <Empty className="py-32">
      <EmptyHeader>
        <EmptyTitle>
          <h1 className="text-5xl font-extrabold tracking-tighter sm:text-7xl">{heading}</h1>
        </EmptyTitle>
        <EmptyDescription className="text-lg">{text}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button nativeButton={false} render={<Link to="/" />}>
          {action}
        </Button>
      </EmptyContent>
    </Empty>
  );
}
