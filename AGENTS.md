# Portfolio

- Routes, `head`, SEO or deploy changes: first load `@tanstack/router-core#router-core/ssr` and `@tanstack/start-client-core#start-core/deployment` with `bunx --no-install --package @tanstack/intent intent load <skill>`. `intent list` shows the rest.
- The résumé source is `resume/resume.tex`, not Overleaf. The pre-commit hook rebuilds the PDF, social card and favicons when their sources are staged.
- `src/content/profile.ts` owns the site URL, email, name and role. `public/robots.txt` and `resume/resume.tex` can't import it, so change them with it.
- Pixel canvases go through `useCanvas`, which owns the clock, pointer and reduced motion. `src/components/nile/scene.ts` stays a pure renderer because `bun run og` also draws the social card with it.
- The social card is imported rather than kept in `public/` so its URL changes with its content and link previews drop their cached copy.
- See a change in a browser with `bun run build && bun run start`, then `bun run shot` (`--help` lists hover, element crops and timed frames).
- For a visual-direction request, show 2–3 prototypes with `html_render` before editing `src/`.
- Prefer shadcn components.
- Change site copy only when asked.
- Screenshots use made-up demo data, never real people or customers. Export them as webp at 2x with `magick`.
- Code explains itself without comments; the exception is a why the code can't show.
- Commits and PRs carry no agent attribution.
- Review diffs against `CODING_STANDARDS.md`.
