# Provenance / Source Display

[Open the Figma component](https://www.figma.com/design/YqEqVIuX639b3zh9ljDinP/Research?node-id=52-306) · [Design principle](../principles.md#4-provide-provenance-without-overload)

Put evidence beside the claim it supports. Use a short source summary by default, then let readers open the exact document or section behind a claim.

## Variants

- **Sourced:** Place markers beside supported claims. Keep the source list collapsed until requested.
- **Expanded:** Show the publisher, date or version when known, and a direct link to the supporting material.
- **Partially sourced:** Mark the unsupported text where it appears. Keep citations on the supported claims.
- **No source:** State that no source was found. Offer a manual check if one exists.

Only cite material the system actually used. Source coverage does not measure answer reliability. If personal data informed the answer, explain what was used, where it came from, and how to remove or change that access.

**Example:** Link “Annual leave resets January 1” to the handbook section that says so. If the carryover rule wasn’t found, say that beside the carryover claim.

![Source Display component in four states](../docs/images/component-source-display.png)

## Acceptance criteria

- [ ] Each citation opens evidence for its own claim; unsupported text is marked in words.
- [ ] Time-sensitive sources include an as-of date. Missing dates aren’t invented.
- [ ] Source disclosure works by keyboard, exposes its expanded state to assistive technology, and keeps focus predictable.
- [ ] Markers still make sense without color.

## Sources

[Apple: Machine learning](https://developer.apple.com/design/human-interface-guidelines/machine-learning) on attribution. [Google PAIR: Explainability + Trust](https://pair.withgoogle.com/guidebook-v2/chapter/explainability-trust/) on data sources, their limits, and how much explanation to show.
