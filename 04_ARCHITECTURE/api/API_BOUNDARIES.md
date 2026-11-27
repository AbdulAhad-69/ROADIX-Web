# API Boundaries

No live API or database calls are implemented.

The initial recommendation is Supabase client operations subject to RLS, plus narrowly scoped Edge Functions for server-held secrets, signed callbacks, or trusted business decisions. Do not add a separate Express server unless a documented workload justifies it.

Future operation candidates are listed in 01_DOCUMENTATION/TECHNICAL_ARCHITECTURE.md. Names and request shapes are not final API contracts. Guest request access, location visibility, dispatch assignment, quote approval, payment state, provider verification, and admin override need server/database-authoritative rules.
