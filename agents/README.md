# agents/

Non-runtime development documentation for coding agents (ADR-004). Nothing here is imported by application code.

Use this folder for:

- reusable prompts
- phase instructions
- checklists
- agent-specific guidance

Architecture belongs in [`docs/`](../docs/). Root-level agent rules live in [`CLAUDE.md`](../CLAUDE.md).

## Contents

- [`phase-checklist.md`](phase-checklist.md): definition of done for every playbook phase
- [`hotel-collector/`](hotel-collector/): the `/hotel-collector` command: instructions, save script and hotel records. Copy its `SKILL.md` to `.claude/skills/hotel-collector/` after changing it
- [`destination-creator/`](destination-creator/): the `/destination-creator` command: instructions, save script and destination records. It reuses hotel-collector's download and storage helpers. Copy its `SKILL.md` to `.claude/skills/destination-creator/` after changing it
