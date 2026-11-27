# Web Database Migration Boundary

No schema or migration is included yet. Define the Web-specific request, provider, dispatch, quote, approval, payment, and audit model only after product scope and authorization are reviewed.

Use a dedicated ROADIX Web Supabase project. Never link this workspace to ROADIX-Mobile credentials or project configuration. Keep migration files under version control and test against a local or isolated staging database before deployment. Do not place service-role keys or database passwords in this folder.
