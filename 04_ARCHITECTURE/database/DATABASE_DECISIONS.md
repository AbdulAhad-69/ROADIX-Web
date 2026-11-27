# Database Decisions

- Recommended engine: PostgreSQL with PostGIS for relational integrity and geospatial queries.
- Recommended platform: a new, independent ROADIX Web Supabase project if/when approved.
- No schema, migrations, remote connection, or seed dataset has been created.
- The source ERD is part of a Flutter/mobile SRS and must be reviewed before any Web schema is copied or redesigned.
- Candidate entities include user, provider profile, service request, dispatch attempt, quote version, approval, settlement, review, and audit event. These are not a finalized schema.
- PostGIS should be installed in a dedicated extensions schema. Supabase's current PostGIS guide warns against exposing extension objects through public schema.
- Never connect this Web folder to ROADIX-Mobile configuration.
