# Uncertainty Signaling

[Open the Figma component](https://www.figma.com/design/YqEqVIuX639b3zh9ljDinP/Research?node-id=9-32) · [Design principle](../principles.md#1-make-uncertainty-visible-and-actionable)

Only use confidence bands when you’ve checked that they track result quality and each band changes what the person should do. A band describes reliability; a citation shows where the claim came from. [Keep those signals separate](provenance.md).

## Variants

- **High:** Show the result. Keep its basis available for inspection.
- **Medium:** Point out the part worth checking before someone acts.
- **Low:** Identify what’s missing or uncertain. Offer a check, a correction, or another route.
- **Cannot answer:** Leave out the unsupported answer. Say what’s missing and provide a next step that works without the model.

Keep meaningful statistical results, such as a forecast interval, in their numeric form. Don’t turn an uncalibrated model score into a percentage or a label.

**Example:** “I found the employee leave policy. It doesn’t cover contractors.” Offer **Browse contractor policies** if that library exists.

![Uncertainty Signal component in four states across web and mobile](../docs/images/component-uncertainty-signal.png)

## Acceptance criteria

- [ ] Document the band mapping and check it against observed result quality. Define when to suppress output.
- [ ] Put the signal next to the claim it describes and tell the person what to check.
- [ ] Use a text label and distinct bar shapes. Color is optional for understanding the state.
- [ ] Check 4.5:1 for normal label text and 3:1 for meaningful bars against adjacent colors. Announce the band before the output or once when a streamed answer finishes.
- [ ] The cannot-answer action works with a keyboard and without asking the AI again.

## Sources

[Apple: Machine learning](https://developer.apple.com/design/human-interface-guidelines/machine-learning) on conveying confidence only when it reflects result quality. [Google PAIR: Explainability + Trust](https://pair.withgoogle.com/guidebook-v2/chapter/explainability-trust/) on confidence displays and calibrating trust. The four states above are this library’s design choice.
