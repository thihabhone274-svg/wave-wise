# Phase 5 release gate — 2026-12-16

**Production release: NO-GO.** Offline exhibition candidate is implemented and automated-test checked; physical browser rehearsal still required. No main merge or production DB mutation.

## Defect report
| ID | Severity | Finding | Disposition |
|---|---|---|---|
| WW-R01 | Critical | Five public views lack security_invoker and have anon/authenticated SELECT grants: v_plan_items_enriched, v_travel_plan_totals, travel_plan_cost_summary_v, plan_map_items_v, v_services_enriched. Four plan-related views may bypass row isolation. | Block live release; verify definitions and effective access in staging; revoke unnecessary grants or configure security_invoker. No personal data queried through views. |
| WW-R02 | High | Public service_reactions SELECT true and anon SELECT grant expose user-linked reaction rows. | Block live release; aggregate counts endpoint and owner-only individual reads in staging. |
| WW-R03 | High | Advisor: handle_new_user SECURITY DEFINER executable by anon/authenticated; two functions with mutable search_path; leaked-password protection disabled. | Review trigger-only permissions, search paths and Auth settings; no RPC execution attempted. |
| WW-R04 | Medium | Overlapping permissive owner policies can defeat soft-delete filtering; broad role grants include TRUNCATE, which RLS does not govern. | Review least privilege and consolidate policies; no destructive tests. Data API access is not SQL TRUNCATE access. |
| WW-R05 | Medium | Permanently failed cached satellite layer, map lifecycle leak, silent street tile errors. | Fixed; source checks passed; browser pending. |
| WW-R06 | Medium | Arbitrary or missing provider URL accepted. | Fixed; Node URL validation passed; network reachability pending. |
| WW-R07 | Medium | Missing item/plan target returned without error; missing returned rows could update cache. | Fixed; source checks passed. |
| WW-R08 | Medium | Placeholder Terms and Privacy links implied consent. | Replaced with explicit educational notice and demo link; formal policies required. |
| WW-R09 | Medium | 20 missing hotel capacities, zero context tags, two missing coordinates in live catalog. | Data quality gate; do not invent actual provider facts. |
| WW-R10 | Medium | 36 HTTP(S) official links and 36 HTTP(S) cover images; reachability unverified. | Check every URL from exhibition network. OSM sample tile received; EOX sample not verified. |
| WW-R11 | Medium | Performance advisor: 108 Auth RLS initplan findings; service_reactions user_id FK lacks covering index. | Optimise in staging and benchmark before approval. |

Security reference: https://supabase.com/docs/guides/database/database-linter?lint=0010_security_definer_view ; https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable ; https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select

## Demo
Run a local web server from repo root (`python -m http.server 8000` or Live Server) and open http://localhost:8000/demo.html. Six scenarios, 84 simulated services, 112 variants. Real cloud mapping via memory-only adapter, actual recommendation engine. Add/remove/reset, search, theme, share preview. CSP connect-src none; no Auth, sync, real data, storage, external network or maps. Refresh resets. This is a separate demonstration interface, not the full authenticated app.

## Rehearsal script (6–8 min)
1. Explain simulation label and architecture: UI -> domain engine -> fixture adapter.
2. Solo: 180,000 budget vs 90,000 minimum; choose a hotel and show quantity.
3. Family: 5 travellers, 3 nights; inspect group cost and add each transport leg.
4. Friends: Adventure ranking and remaining budget changes.
5. Business and Couple: compare context.
6. Insufficient budget: 120,000 vs 390,000 known essential minimum; show honest warning.
7. Search, switch theme, preview summary, reset; repeat with Wi-Fi disconnected.
8. Explain security/data limitations; never claim live pricing or availability.

## Acceptance checklist
- [x] Fixes and isolated demo committed, no main or DB mutation.
- [x] Six actual-engine scenarios, add/remove/reset, independent sessions, privacy source checks.
- [ ] Browser: 360px mobile and 1280px desktop, no overflow/console errors; keyboard and touch usable.
- [ ] Rehearse demo with local server offline; inspect network panel for zero external requests.
- [ ] Standard app on staging: two dedicated accounts; verify login/signup/logout, owner A cannot access B plans/items/feedback/saved/private shelf/views; anon cannot read private data.
- [ ] Exercise every route and control: explore, destination, services/filter, details, compare, saved, packages/dining, build steps, drawer add/qty/dates/direction, status/remove, plans, map layers/filter/list, history, notifications, settings/profile/password, feedback and sharing.
- [ ] Verify actual map tiles, images, provider links, clipboard/native share on target browsers.
- [ ] Run seed in disposable PostgreSQL, validate constraints and rollback; check actual authenticated writes.
- [ ] Fix security blockers with separate approval, rerun advisors and negative isolation tests, review privacy/terms.
- [ ] Measure browser load times/network requests and usability; obtain sign-off.

## Evidence and limits
10 Phase 5 checks passed in isolated JS; URL guard tested separately using the actual Node URL API (isolated runner lacks URL). Run node --test tests/*.test.js locally for the complete suite. Engine microbenchmark: 600 rank+assess iterations on 84 service fixtures, 160 ms total (0.27 ms/iteration), isolated JS only; not browser latency or database throughput. Actual browser, live two-account RLS, staging seed and physical rehearsal not performed. GitHub clone into local runtime failed DNS resolution. RLS enabled 23/23 public tables, inspected owner predicates; this does not establish isolation through views. No personal rows accessed for testing.
