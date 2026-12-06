# ROADIX Web

Emergency-first roadside assistance and verified mechanic dispatch web application for Bangladesh.

## Tech Stack

- **Framework:** Next.js (App Router on Node.js) + TypeScript (strict)
- **UI & Styling:** Tailwind CSS v4 + shadcn/ui (Radix) + `lucide-react` (60-30-10 Light Theme: White / Dark Blue / Red)
- **Database:** NeonDB (PostgreSQL) + Drizzle ORM + versioned SQL migrations
- **Auth:** Better Auth (Email/Password + optional Google OAuth, authenticated access)
- **Maps & Media:** Leaflet / OpenStreetMap + Cloudinary (server-signed uploads)

## Local Commands

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build

# Drizzle + NeonDB
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
```
