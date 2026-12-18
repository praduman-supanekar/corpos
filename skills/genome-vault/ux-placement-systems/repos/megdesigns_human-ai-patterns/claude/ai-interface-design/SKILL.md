---
name: ai-interface-design
description: Design or review interfaces that show AI-generated answers, recommendations, or actions. Use for AI assistants, copilots, and features that retrieve, generate, or act on information.
---

# AI Interface Design

Follow the product’s design system. Apply these patterns where they change what a person can understand or do.

- **Uncertainty.** Show a confidence band only if it reflects measured result quality and changes the next step. Use a label and distinct shapes as well as color. Keep meaningful statistical values, such as forecast intervals.
- **Sources.** Attach sources to the claims they support. Mark missing evidence in place. Only cite material the system actually used.
- **Control.** Let people edit generated work in place and undo reversible actions. Before sending, spending, publishing, or making an irreversible change, show what will happen, who or what it affects, and ask for approval.
- **Fallback.** Say what failed and what was saved. Give people a next step that works without AI where possible. If no safe alternative exists, say so. Don’t show an unsupported answer beside a cannot-answer state.

Use clear action labels and visible focus. Make the controls keyboard operable, and make states readable without color. Check WCAG 2.2 AA contrast and use the platform’s touch target guidance. Avoid decorative AI badges or effects that compete with the task.

**Example:** “I couldn’t find a policy for contractors. Your question is saved.” Offer **Browse the handbook** if the handbook is available without AI.
