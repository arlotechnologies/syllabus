# Syllabus contributor guide for Claude

@AGENTS.md

Start with [README.md](README.md) for setup and [STACK.md](STACK.md) for code ownership. Consult [INFRASTRUCTURE.md](INFRASTRUCTURE.md) before changing persistence, scheduled tasks or provider settings.

## Before editing

1. Check the current branch and working tree. The root application and `ai-resume-builder/` have separate packages.
2. Read the installed Next.js guide for the API being changed. Trace the existing route, session check, storage adapter and callers.
3. Keep changes scoped. Preserve user work, dashboard routes and public profile aliases.

## Before handing off

Run the relevant [release checks](PLAN.md). Report the exact checks completed and identify anything requiring a real account, database or provider. Update setup documentation when introducing configuration. Keep secrets, browser traces and personal records out of commits. Confirm the remote branch after an authorized push.
