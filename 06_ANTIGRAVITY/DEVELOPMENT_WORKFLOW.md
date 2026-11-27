# Development Workflow

1. Read AGENTS.md and the product/architecture source of truth.
2. Turn the request into a small feature scope and acceptance checks.
3. Inspect the current source, packages, Git status, and related integrations.
4. Plan stages, failure states, data access, privacy, and security boundaries.
5. Implement the smallest complete change.
6. Run relevant lint/build/tests and safe local or isolated staging checks.
7. Inspect responsive rendering and the actual user-visible states.
8. Fix failures and rerun the failed checks.
9. Update requirements, architecture notes, changelog, and task status.
10. Report modified files, verified behavior, checks and results, limitations, and next step.

Never claim an integration works based on mocks or source review alone. Keep Mobile code and services outside this workflow.
