# Coding standards

Judgement calls for reviewing a diff. Anything mechanical belongs in `.oxlintrc.json`, `knip.json` or `lefthook.yml` instead.

- **Reuse first.** Before accepting a new pipeline, loop or helper, check for an existing one in the repo (`useCanvas`, `pageHead`, `caseStudies`, `ExternalLink`) or a library that already does it.
- **Listing pages stay light.** Modules the home page imports carry metadata only; heavy content loads from the page that shows it, as `StoryArticle` does with the MDX.
- **Linked fields stay linked.** Values that must agree (a route and its slug, a type and the plugin that emits it) come from one source rather than being written twice.
- **Motion is checked in motion.** UI changes with transitions come with timed frames from `bun run shot --frames`, not only end states.
