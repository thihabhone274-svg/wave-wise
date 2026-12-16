# Phase 3 — Recommendation V2

Pure engine in js/core/recommendation.js. Store adapter derives active spending; planner supplies actual trip inputs. Prices are estimates, not inventory or booking guarantees.

- Hotel: ceil(travelers / capacity) × unit price × nights. Unknown room capacity is excluded from ranked estimates; same-day plans do not recommend a hotel.
- Coach: passengers × unit price per leg. Private transport: ceil(travelers / vehicle capacity) × unit price per leg, only with explicit pricing_basis. Activities: participants × unit price; free activity costs zero.
- Existing active hotel and transport legs are not suggested again by default. Alternatives remain browsable. Failed/disliked items do not consume budget.
- Rank affordability, estimated missing-essential reserve, category target, purpose and group context. Targets are soft heuristics, not spending constraints.
- One best variant per service per leg; diversified shortlist and explicit explanations. Preferred option first in drawer, schedule direction constrained, activity date explicit. API validates selected variant and price against the loaded catalog.
- Missing essential prices are unknown, not guaranteed feasible. Over-budget options are explicitly labelled.
- Explore uses discovery rather than fictitious personalised budget or availability.

Limitations: not a global itinerary optimiser or live inventory system. Essential estimate assumes one hotel option covering all nights plus transport each way; ignores food, tax, availability, travel restrictions and other expenses. Existing selected item capacity/duration is not re-optimised after edits. Live catalog still lacks confirmed capacities/tags. Demo fixtures are not installed in live database. Browser, real Auth and PostgreSQL staging acceptance remain pending.

Run `node --test tests/*.test.js`. Tests cover engine, mapping, Compute adapter, six synthetic scenarios, budget boundaries and schedule timing. Chat verification uses isolated JavaScript with mocks, not live writes.
