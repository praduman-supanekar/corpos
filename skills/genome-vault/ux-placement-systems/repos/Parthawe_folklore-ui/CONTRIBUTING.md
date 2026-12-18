# Contribute to Folklore

Folklore helps people name interfaces, understand their parts, and prepare useful implementation and review briefs. Contributions can improve terminology, search phrases, accessibility, specimens, sources, skills, or documentation.

[Try the website](https://parthawe.github.io/folklore-ui/) · [Community discussions](https://github.com/Parthawe/folklore-community/discussions) · [Open an issue](https://github.com/Parthawe/folklore-ui/issues/new/choose)

## Choose a starting point

- **A question or idea:** start a community discussion. Informal descriptions are welcome.
- **Broken behavior:** use the bug-report form with steps, expected behavior, browser, and viewport.
- **A missing pattern:** use the pattern-proposal form. Include the task, distinguishing behavior, platform, and a primary source.
- **A review recommendation that does not fit:** use the review-feedback form. Include the task and reported description, what the planner suggests, and why the advice fails in context.
- **A small correction:** open a pull request and explain what was wrong.

Before starting a large feature or changing the visual direction, discuss the problem and proposed scope. Keep unrelated changes in separate pull requests.

## Run locally

Use Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev
```

The development server prints its local URL. Astro uses `/folklore-ui` as the project base.

## Find the relevant files

| Area | Location |
| --- | --- |
| Catalog entries and informal phrases | `content/catalog.mjs` |
| Working examples | `src/components/Specimen.astro` |
| Anatomy interaction targets | `src/scripts/app.ts` |
| Search and specimen desk | `src/lib/search.mjs`, `src/scripts/desk.ts` |
| Review planner and sources | `src/lib/design-review.mjs` |
| Review UI | `src/pages/review/`, `src/scripts/design-review.ts` |
| Visual conventions | `DESIGN.md`, `src/styles/` |
| Offline skills | `plugin/skills/` |

Generated catalog JSON, entry Markdown, and the audit engine copy must stay in sync. Edit their source files, then run generation through `npm run release` or `npm run build`. Do not patch only the generated copy.

## Add a useful entry

Include an original description, stable ID, informal search phrases, platform-specific API vocabulary, meaningful anatomy, behavior, debugging notes, related entries, and primary documentation. Explain what distinguishes it from similar patterns. Add a working specimen and anatomy targets. Clearly label browser simulations of native UI and informal style names.

Keep artwork and writing original. Do not bundle commercial fonts or copy reference-site assets. Preserve copyright and third-party notices.

## Check the change

```sh
npm run validate
npm test
npm run check
npm run release
npm run build
npx playwright install chromium
npm run test:browser
```

For UI changes, inspect desktop and phone layouts and try the actual interaction with mouse and keyboard. Preserve search, the complete live example, and clickable anatomy together at 1280×720 and 1440×900. Check empty, error, disabled, and recovery states relevant to the change. Automated checks do not replace native-platform testing or user research.

Review advice must distinguish user-reported details, observed behavior, measured facts, and checks that still need testing. Do not add an AI-authorship score or treat a visual pattern as a defect without a task consequence.

## Open the pull request

Explain the problem, resulting behavior, and verification. Include a screenshot for visible UI changes. List meaningful limitations. Do not claim unrun checks or invent user outcomes. Maintainers review the contribution before it becomes part of the project.

Follow the [community guidelines](CODE_OF_CONDUCT.md). Original work in this repository is MIT licensed; third-party materials retain their licenses.
