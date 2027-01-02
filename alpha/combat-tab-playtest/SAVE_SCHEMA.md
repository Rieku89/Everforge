# Save compatibility
Schema 30011 and localStorage namespace everforge-alpha-accessory-a5c-v1 unchanged. UI selections/disclosures are transient, not save fields. Same-schema alpha.2 reload and all existing imports and transaction rollback tests passed. No real player save accessed or reset. Older v30010 migration remains from alpha.2. Alpha.2 is direct same-schema rollback; export current save first. Alpha.1 requires the appropriate v30010 backup. Original v0.4.3 remains separate. Save & reload explicitly checkpoints then reloads; existing lock and invalid-save safeguards remain.

Alpha.4: no schema or localStorage key change. Navigation selection is transient UI state; existing progress and save protections remain intact.
