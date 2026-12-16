# Phase 4 — Product UX

## Scope
- Contextual search in Explore, destination, packages, dining guide, planner step 2, My Plans, Saved and Map. Detail/settings/history/notification pages and trip info hide the header control. Filter Services retains one local filter, now matching provider/destination/facilities as well as name and using the catalog's price range. Search suggestions navigate to matching items without re-rendering forms.
- Like/dislike are immediate, optional private feedback is independent. Feedback accepts like/dislike/report/suggestion, category reasons (up to 3), experience (self-reported), source page and optional 1,000-character comment. Existing text feedback_type and JSONB reason_codes carry type and namespaced context. Legacy codes still display. No schema migration or policy change. Package listing feedback remains available; public reactions only for rows backed by service UUID.
- Planner cards prioritise group estimate from actual variants; unknown costs are explicitly labelled. Browse cards retain save, compare, reactions and detail action. Recommendation cards limit displayed reasons to three.
- Share dialog on planner and trip detail: destination only by default; optional name, dates, traveller count, budget and itinerary. Preview then copy, native device share when supported, or download plain text. No public token, private URL, authentication data, IDs, notes, or feedback in payload. No server writes.
- Coastal Daylight is default for new visitors; Ocean Night and stored preferences retained. Responsive search/dialog CSS, readable text and reduced-motion support.

## Verification
Run node --test tests/*.test.js. Unit and mocked API tests and source integration checks do not replace a real browser, keyboard, screen-reader, mobile or live RLS/auth acceptance test. Theme is not visually certified yet. Native Share and clipboard depend on browser support; manual selection/download remain available. Production feedback values and RLS should be acceptance-tested using a dedicated staging account. No production database writes or main branch changes.
