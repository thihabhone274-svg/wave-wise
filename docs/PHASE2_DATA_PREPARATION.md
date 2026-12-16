# Wave Wise V2 — Phase 2 (development only)

## Verified baseline (live catalog, read-only)
- 4 destinations; 36 services; 8 packages. Kanthaya has no services and Ngapali has no transport.
- 20 of 23 accommodation variants have NULL capacity; 0 of 36 service rows have an array at details.context_tags.
- Existing pricing_type CHECK allows per_night, per_stay, per_way_per_person, per_person, per_dish_reference, included_in_package and free.
- No Supabase development branch exists. No live schema/data writes have been made. Do not create a billable branch without approval.

## Isolated simulation
Run `node --test tests/*.test.js`. The fixture creates 84 fictional services (28 hotels, 16 transport, 24 activities, 16 restaurants), 12 fictional packages and 112 variants (56 room, 32 transport schedule, 24 activity). Six scenarios contain no account identifiers and use a configurable start date.
Names and slugs are labelled [DEMO] / demo-, details.is_simulated=true, prices and schedules are fictional, links are example.invalid and exact business coordinates are intentionally absent. No fake ratings or public reviews.
Fixtures are not loaded automatically by the production application.

## Staging SQL (not executed)
`node scripts/export-demo-seed.js > demo-seed.sql` generates SQL only. Use a disposable PostgreSQL/Supabase environment containing a compatible but completely empty public schema. Review the SQL, schema and constraints first. The transaction refuses to seed when the public catalog or user tables are non-empty and requires the same session to set `SET wavewise.demo_seed_allowed = 'yes';`. Never set this flag on the existing connected project. Existing catalog categories must be absent for this seed; do not delete production categories to satisfy the guard. This SQL was generated from known columns/checks but has not been executed on PostgreSQL.

## Contract for Phase 3
- Use details.context_tags (lowercase semantic values) independently of facilities; loader maintains backwards-compatible tags union.
- Retain variant priceUnit, capacity, durationMinutes, active flag; inactive variants are not offered in the selectable variant list.
- per_stay remains a legacy DB enum for private transport fixtures, with explicit details.pricing_basis='per_vehicle_per_way'; Phase 3 must use the latter and ceil(travelers/capacity) per leg. Never reinterpret every existing per_stay record as private transport.
- Outbound and return fixture directions are recorded in variant notes. They are inputs for the next planner change, not proof that the current planner filters direction-specific schedules.
- Reference scenario totals are test oracles, not output of the current recommendation engine. Do not claim the engine supports these scenarios until integrated tests pass.
- Missing production room capacities require provider evidence or explicit confirmation that a listing is simulated. Do not fill unknown real capacity with fabricated facts.

## Remaining gates
Phase 1: browser/real Auth and two-user RLS acceptance testing remains pending (repository access via connector only; local runtime has no GitHub network access).
Phase 2: isolated PostgreSQL seed dry run, data classification and provider verification, active service/variant selection including legacy snapshots, demo UI integration and scenario end-to-end tests remain pending. No migration or seed applied to production.
