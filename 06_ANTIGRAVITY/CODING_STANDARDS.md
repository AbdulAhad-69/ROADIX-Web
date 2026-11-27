# Coding Standards

- Use TypeScript for application code and keep strict compiler settings.
- Use semantic HTML and accessible labels, keyboard focus, and error messages.
- Keep components focused; extract shared UI only when repeated.
- Keep styling in Tailwind utilities with a small token set and global CSS for base rules.
- Validate external input at runtime before using it in trusted operations.
- Treat money, request state, provider eligibility, location, and roles as domain rules, not UI-only state.
- Keep secrets and sensitive data out of client bundles, logs, screenshots, and commits.
- Do not create fake/live-looking integrations. Clearly mark synthetic/demo data.
- Keep npm package-lock.json committed and use npm consistently.
- Add a dependency only when a documented feature requires it; explain alternatives.
- Run npm run lint and npm run build for foundation changes. Add/run focused tests for non-trivial logic and features when requested by project workflow.
- Never claim checks passed without running them.
