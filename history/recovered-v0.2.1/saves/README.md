# Save compatibility
Existing browser storage key: everforge01. Keep production origin unchanged. v0.2 uses schema version 2; v0.2.1 retains it with additional fields. Future schema changes require explicit migration and tests with older fixtures. Never silently reset invalid or unknown saves; preserve original and offer recovery. Export/import JSON remains supported. No personal player saves in repository.

Candidate retains everforge01 and schema version 2; adds savedAt and carry when needed. No destructive migration. Actual player save and browser import/export not tested.
