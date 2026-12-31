# H00 fresh tests and verification results
Exact candidate: development/gameplay-first/phase-05b/index.html, blob 1d32735ddc5eb645b5e01b4d8db150e6729a83bc. Node v24.24.0. Existing scripts retrieved, hashed and run without alteration, with synthetic local VM data. No actual player save read or modified.
| Script | Exit | Result | Log |
|---|---:|---|---|
| hybrid_test.cjs | 0 | 59 passed, 0 failed | [log](test-logs/hybrid_test.txt) |
| tier_test.cjs | 0 | 75 passed, 0 failed | [log](test-logs/tier_test.txt) |
| phase04b_test.cjs | 0 | 38 passed, 0 failed | [log](test-logs/phase04b_test.txt) |
| balance_probe.cjs | 0 | 18 passed, 0 failed | [log](test-logs/balance_probe.txt) |

Total 190 overlapping assertions; does not mean 190 independent systems or real physical tests. Reproduce with `node development/gameplay-first/phase-05b/hybrid_test.cjs` etc. Historical regression runner and its original recorded 2,196 adapted checks retained, not re-executed in H00. No claims of full progression or final balance.

Other tests: five complete recursive branch tree lists, 515 original union path keys, 0 non-base conflict, 0 base deletion, 0 empty blobs. 59 hosted source UIDs match raw SHA-1 of recovered Git bytes (7/7 production, 7/7 rollback, 45/45 art). ZIP CRC 13 Library +1 project; cleaned sprite hashes 5/5. Crosswalk builders rerun twice byte-identical; 300 weapon entries (189 candidate +111 future); 130 registered/approved/held bestiary entries (56+73+1). 56 source mechanical field matches, 5 proposed ambiguous alias pairs explicitly unresolved. Embedded T2 shared config fields and hybrid config exact equality. Public repo archive manifest preserves originals; all old branches remain unmodified. Final tree should be checked after commit against input manifest, allowing only documented README and START_HERE entry-point updates.

## Limits
No fresh direct hosted HTML byte download due truncated Vercel file-content API, no interactive host browser smoke, actual iPhone/PWA touch and app lifecycle, real storage failure/concurrent writers, complete fresh progression, economy balance or asset pixel/rig QA. Browser gates are H01/11 and H26–28, not closed by these tests. 
