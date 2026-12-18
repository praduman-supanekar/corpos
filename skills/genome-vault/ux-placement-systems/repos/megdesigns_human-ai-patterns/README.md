# AI Interaction Pattern Library

Design patterns that help people see what AI knows, check where an answer came from, and stay in control.

**[Open the Figma library](https://www.figma.com/design/YqEqVIuX639b3zh9ljDinP/Research)** · **[Download the Claude skill](https://github.com/megdesigns/human-ai-patterns/releases/download/claude-skill-v1.0.1/ai-interface-design.zip)** · [Review checklist](principles.md#reviewers-short-list)

![Document review prototype showing uncertainty, claim-level sources, and an approval step](docs/images/screen-web-document-review.png)

## The components

- [Uncertainty](patterns/uncertainty-signaling.md): Say why the AI is unsure and what the user can check.
- [Manual fallback](patterns/graceful-failure.md): If the AI can’t help, show what was saved and how to keep going.
- [User control](patterns/user-control.md): Show what will change before approval. Offer undo when it works.
- [Sources](patterns/provenance.md): Put a source beside the claim it supports.

Each pattern includes a Figma component, accessibility notes, and a checklist you can use in a design review. The Figma library has web and mobile variants.

## Try it in Claude

Upload the ZIP as-is under **Customize → Skills → Upload a skill**. The skill gives Claude these patterns to use when designing or reviewing AI interfaces. [See other setup options](claude/README.md).

## Validation screens

<details>
<summary>See the other five prototype screens</summary>

- [Policy assistant: answer with sources](docs/images/screen-mobile-sourced.png)
- [Policy assistant: no supported answer](docs/images/screen-mobile-cannot-answer.png)
- [Robotics dashboard: lost connection](docs/images/screen-robotics.png)
- [Driver assistance: poor visibility](docs/images/screen-vehicle.png)
- [Industrial dashboard: sensor dropout](docs/images/screen-industrial.png)

</details>

## Research and scope

I built this as an independent project. The [design principles](principles.md) draw on [Apple’s Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/generative-ai) and [Google’s People + AI Guidebook](https://pair.withgoogle.com/guidebook-v2/), with [WCAG 2.2](https://www.w3.org/TR/WCAG22/) as the accessibility reference. The screens illustrate the patterns; they aren’t presented as results from a user study.

[Marian Gasinu](https://mariangasinu.com) · [CC BY 4.0](LICENSE) · [Third-party notices](NOTICE.md)
