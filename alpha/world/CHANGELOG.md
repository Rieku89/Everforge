# A1 candidate changelog

- Added isolated expanded world-state progression with stable biome IDs, legacy navigation permits, explicit playable content cap, farm versus push, first-clear events and realm/biome portal progression.
- Added lossless v0.4.3-schema migration checkpoint, separate alpha storage key, revision validation, exact backup export and fail-closed conflicts. Existing save/account stays read-only in the foundation.
- Factored shared browser/Node preflight and migration core; generated browser-compatible Web Crypto/Web Locks adapter with no external runtime dependencies.
- Added exhaustive progression, synthetic migration, sandbox bundle and browser harness tests. Real Chromium launch blocked by missing executable. Baseline suite 168/168 passed.
- No production gameplay, save, balance, UI, artwork, deployment or release number changes.
