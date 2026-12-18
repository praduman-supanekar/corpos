# Using this library with Claude

## Claude web or desktop

1. [Download the skill ZIP](https://github.com/megdesigns/human-ai-patterns/releases/download/claude-skill-v1.0.1/ai-interface-design.zip).
2. In Claude, open **Customize → Skills → Upload a skill** and choose the ZIP as-is. No cloning or unzipping.

## Claude Code

From the root of this repository, copy the skill into your personal skills folder:

```sh
mkdir -p ~/.claude/skills
cp -R claude/ai-interface-design ~/.claude/skills/
```

Use `.claude/skills/` in your project instead if you want it to travel with that project. Run `/ai-interface-design` to invoke it directly.

## Project instructions or one-off prompt

Paste the body of [SKILL.md](ai-interface-design/SKILL.md), below the frontmatter, into your project instructions or a chat.

Try: “Design the state where the policy assistant can’t find an answer.” Look for a specific explanation and a way to keep going without retrying the AI.
