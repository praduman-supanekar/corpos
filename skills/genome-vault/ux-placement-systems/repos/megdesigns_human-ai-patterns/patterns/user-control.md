# User Control & Reversibility

[Open the Figma components](https://www.figma.com/design/YqEqVIuX639b3zh9ljDinP/Research?node-id=49-274) · [Design principle](../principles.md#2-preserve-control-and-reversibility)

Let people edit generated work in place. Before AI sends, spends, publishes, or makes an irreversible change, show what will happen and let the person decide.

## Variants

- **Edit:** Keep the generated draft in the editor. Cancel restores the previous version; Save makes the correction visible.
- **Undo:** Reverse the action at the same scope. A batch action gets one way to undo the whole batch. Keep undo available after the toast disappears.
- **Approve:** Show the destination, affected items, and what changes. Use a specific button label, such as **Send 3 messages**.
- **Reject or try again:** Preserve the draft where practical. Accept guidance on what to change rather than silently discarding the person’s work.

**Example:** Before publishing, show the 3 pages by name and state if publication can’t be undone. Keep **Cancel** available up to the commit point.

![Approval Step component with preview and confirmation states](../docs/images/component-approval-step.png)

## Acceptance criteria

- [ ] Save and cancel behave predictably, and any “Edited by you” label is accurate.
- [ ] Approval shows the affected items and destination before execution. Irreversible actions say so in plain language.
- [ ] Undo is discoverable after any temporary notification and works for the full affected scope where reversal is possible.
- [ ] A keyboard user can review scope, cancel, and confirm. Focus returns to a useful location after dismissal.

## Sources

[Apple: Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai) and [Machine learning](https://developer.apple.com/design/human-interface-guidelines/machine-learning) on corrections, dismissal, and alternatives. [Google PAIR: Feedback + Control](https://pair.withgoogle.com/guidebook-v2/chapter/feedback-controls/) on previewing, editing, and undoing. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for keyboard access and timing.
