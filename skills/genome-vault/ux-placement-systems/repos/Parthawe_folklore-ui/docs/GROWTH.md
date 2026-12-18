# Help useful work travel

Folklore should earn attention by helping people make interesting things. Stars are one signal of interest; a successful first task and a useful contribution matter too.

## Starting point

Checked 29 November 2026: the source repo had 0 stars and 0 forks. Its latest GitHub release was v1.0.0 while the live site and plugin were already at 1.2.1. The README showed a brand banner but no product screenshot. This is a baseline, not a prediction.

## What the reference repos demonstrate

- [Impeccable](https://github.com/pbakaus/impeccable) explains a specific job for coding agents, provides direct installation, and documents what each capability does.
- [shadcn/ui](https://github.com/shadcn-ui/ui) states what people can build and makes its documentation easy to find.
- [GitHub topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics) help classify a repo for discovery.
- [GitHub social previews](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview) help identify a project when its link is shared.

These are observable presentation choices, not evidence that any single choice caused their star counts. Folklore should keep its own small, inspectable workflow.

## The adoption path

1. Someone encounters one interesting interface question.
2. A direct link opens the matching working specimen.
3. They click an anatomy part, try a behavior, or copy a brief.
4. They install the skill or keep the source repo for another project.
5. They share an example, suggest a missing pattern, or contribute a correction.

Point demo, release, and star links to `Parthawe/folklore-ui`. Use `folklore-community` for conversation. Keep one canonical code and release location.

## A small publishing loop

For each experiment, make something worth trying before writing a launch post:

- Choose a concrete question: scrim versus popover, skeleton versus spinner, or the tiny app icon beside the Mac clock.
- Show the live behavior and its most useful distinction. Name the platform and any simulation limits.
- Include the exact phrase people can search, a direct demo link, and a build prompt they can use.
- Ask for one useful response, such as a missing pattern or an example that fails. Reply to real questions and fix recurring friction.
- Use one relevant community at a time, follow its posting rules, and disclose that you made the tool.

The first concrete experiment is [Skeleton versus Spinner](https://parthawe.github.io/folklore-ui/compare/?a=skeleton&b=spinner): two working specimens with shared success, failure, and reset controls. Its shareable link and copyable build brief connect the demonstration to actual use.

Start with two small, working examples in a week. Repeat only when there is something new to show. Share the artifact people can try, then explain what changed. Do not turn every commit into an announcement.

## Measure without adding website tracking

Run the manual snapshot command before a launch and after it has had time to reach people:

```sh
npm run growth:metrics
```

It uses your authenticated GitHub CLI to save stars, forks, release-asset downloads, and available 14-day traffic totals under ignored `artifacts/`. Missing traffic permissions are recorded as unavailable. No visitor tracking is added to the website.

Compare changes between snapshots. Unique visitors and cloners are GitHub’s aggregate metrics; asset downloads are not verified installations and can include maintainer or automated downloads. Referrers and traffic cover a limited window. Do not add overlapping 14-day totals together or attribute every new star to the latest post.

Review these questions after an experiment:

- Did new people find the repo and open or clone the project?
- Could they try the demo and install the skill without help?
- Which questions or failures recurred?
- Did someone make or contribute something useful?
- Did stars grow alongside that use?

## Prepared launch materials

See [launch drafts](LAUNCH_DRAFTS.md), the real [specimen screenshot](assets/specimen-desk.jpg), and the 1280×640 [social-preview card](assets/social-preview.png). Drafts are for review; they have not been submitted to external communities.

The website serves its share card through Open Graph and Twitter metadata. Setting GitHub’s custom repository preview requires uploading the card through repository Settings → Social preview while signed in. Keep this distinction clear when reporting launch work.
