# Test on another laptop

1. Extract ZIP. For offline exhibition, open demo.html. No key or real account needed.
2. For full application, start VS Code Live Server at index.html (or python -m http.server 8000).
3. In Configure test database, enter your dedicated staging project URL and modern sb_publishable_ key from the Supabase dashboard. The project must have the compatible Wave Wise schema. Connect & reload. The status distinguishes missing configuration, SDK failure and catalog failure. No API key is shipped in the repository. Never enter service_role or sb_secret keys. Existing manual cloud.js settings still work; tab session config takes precedence.
4. Clear test connection when done and sign out of any test account. Close the private browser window. Do not use the currently vulnerable production database or real accounts on a borrowed laptop; see PHASE5_RELEASE_GATE.md. This patch does not fix its database security blockers.
5. Compare uses a bounded 18–20px SVG instead of the oversized raster image; compare selection logic is unchanged.

Checks: node --test tests/connection_compare_hotfix.test.js. Actual borrowed laptop/browser/online staging connection not verified.
