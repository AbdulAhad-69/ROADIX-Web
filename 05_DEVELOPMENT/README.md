# Development Foundation

The runnable application lives at the ROADIX-Web project root so Antigravity can load AGENTS.md and developers can open the repository directly.

## Source layout

- src/App.tsx: current static foundation placeholder.
- src/lib/supabase/client.ts: lazy client factory; requires public project configuration and does not connect until called.
- src/index.css: Tailwind import, provisional brand token, and global reset/accessibility focus.
- 02_BRANDING_AND_ASSETS/logos: copied ROADIX mark used by the shell.
- .env.example: public browser keys only; no backend is configured.
- 05_DEVELOPMENT/supabase/migrations/README.md: integration and migration boundary notes.

Create feature folders when requirements are approved. Do not duplicate this app under 05_DEVELOPMENT.
