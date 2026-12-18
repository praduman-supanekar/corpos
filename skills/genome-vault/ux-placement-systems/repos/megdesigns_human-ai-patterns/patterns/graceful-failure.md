# Graceful Failure & Manual Fallback

[Open the Figma component](https://www.figma.com/design/YqEqVIuX639b3zh9ljDinP/Research?node-id=18-84) · [Design principle](../principles.md#3-design-for-graceful-failure-and-a-manual-path)

Tell people what stopped, what they still have, and how they can continue. Keep retry secondary when a person can finish the task without AI.

## Variants

- **Cannot answer:** Name the missing evidence. Offer a real search, browse, or handoff option.
- **Low confidence:** Keep useful material visible and mark what needs checking. Suppress an answer below the reliability floor.
- **Error:** Say whether the draft was saved and whether anything was sent.
- **Offline:** Name what still works and what must wait for a connection.

If no safe manual path exists, say so. Offer an escalation only when someone can actually respond.

**Example:** “I couldn’t search the handbook. Your question is saved.” Primary action: **Browse the handbook**.

![Fallback Block component showing four failure states](../docs/images/component-fallback-block.png)

## Acceptance criteria

- [ ] The message names the failure and accurately states what was preserved.
- [ ] Someone has tested the manual route with AI unavailable. If the route doesn’t exist, the screen explains the limit.
- [ ] Loading, partial results, empty results, errors, and offline each have a defined treatment.
- [ ] A screen reader gets one status announcement, or focus moves to the heading if it replaced focused output. States remain clear without color.
- [ ] Cancel stops the underlying request where cancellation is offered.

## Sources

[Apple: Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai) on experiences that still work without generative features. [Google PAIR: Errors + Graceful Failure](https://pair.withgoogle.com/guidebook-v2/chapter/errors-failing/) and [Feedback + Control](https://pair.withgoogle.com/guidebook-v2/chapter/feedback-controls/) on recovery and handing control back.
