# Principles

Use these checks alongside the [pattern guides](patterns/README.md). The examples are design proposals. Check them with your users, models, and workflows before relying on them.

## 1. Make uncertainty visible and actionable

Label uncertainty where it affects a decision. Say why the result needs checking and offer a way to check it. Use a confidence band only when you can show that it reflects result quality. [Uncertainty pattern](patterns/uncertainty-signaling.md)

## 2. Preserve control and reversibility

Let people edit generated output in place. Before consequential actions, show what will change and ask for approval. Give people a reliable undo wherever reversal is possible. Say when it isn’t. [User control pattern](patterns/user-control.md)

## 3. Design for graceful failure and a manual path

Explain what stopped and what was saved. Give people a way to continue without the AI whenever a safe alternative exists. Test that path with the AI unavailable. [Fallback pattern](patterns/graceful-failure.md)

## 4. Provide provenance without overload

Show which source supports which claim. Mention when information was current if timing affects a decision. Mark unsupported claims in plain language. [Source display pattern](patterns/provenance.md)

## 5. Build for accessibility

People should be able to check a source, correct a result, and recover from failure with a keyboard or screen reader. Pair color with text or shape. Use [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) to check the implementation; the mockups alone don’t establish conformance.

## 6. Use familiar interaction patterns

Keep the interface consistent with the rest of the product. Use specific action labels, place controls where people need them, and reserve visual emphasis for information that affects the task. Label AI output plainly when its origin matters.

## Reviewer's short list

- [ ] Any confidence signal has a documented basis and tells the person what to check.
- [ ] People can edit the output, cancel changes, and undo reversible actions at the right scope.
- [ ] Approval shows the affected items, destination, and any irreversible effect.
- [ ] Failure states say what survived and offer a tested manual next step when one is available.
- [ ] Claims link to their sources, and time-sensitive information has an as-of date.
- [ ] Labels, states, and controls work without relying on color or a mouse.

## Scope and applicability

The components are designed for screens. The vehicle, robotics, and industrial examples are interface concepts, not operating procedures or safety specifications.

## Sources

- **Apple Human Interface Guidelines:** [Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai) and [Machine learning](https://developer.apple.com/design/human-interface-guidelines/machine-learning) for control, corrections, fallback, and attribution.
- **Google People + AI Guidebook:** [Mental Models](https://pair.withgoogle.com/guidebook-v2/chapter/mental-models/), [Explainability + Trust](https://pair.withgoogle.com/guidebook-v2/chapter/explainability-trust/), [Feedback + Control](https://pair.withgoogle.com/guidebook-v2/chapter/feedback-controls/), and [Errors + Graceful Failure](https://pair.withgoogle.com/guidebook-v2/chapter/errors-failing/) for expectations, explanations, and recovery.
- **W3C:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessibility. See the [third-party notices](NOTICE.md) for attribution.
