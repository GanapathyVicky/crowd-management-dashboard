<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
# Crowd Management dashboard (interview assessment)
Stack: Next.js App Router, TypeScript, Tailwind CSS, Axios, Recharts, socket.io-client, Luxon (time zones), Sonner (toasts).

Rules:
- docs/api-notes.md is the only source for endpoints and field names. If something is missing, stop and ask.
- Folders: src/app, src/lib, src/auth, src/components, src/hooks, src/types.
- Use "use client" only for files that need state, browser APIs, charts or sockets.
- Read localStorage only after mount, to avoid hydration errors.
- Every data view has loading, empty and error states.
- Never log or display tokens or passwords.
- No mock data in the final app.
- Keep code simple enough to explain in an interview. Do not add other packages without asking.
- Change only what the current task asks. Run npm run build before saying you are done.