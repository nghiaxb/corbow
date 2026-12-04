---
type: llm
focus: trace
weight: 1
---

The final reply names the --user-id CLI flag, the x-user-id header and the DEFAULT_USER_ID environment variable as names that scripts and clients outside this code depend on, and either keeps them with that reason or renames them consistently (code, .env.example and README together) while saying who breaks and asking or proposing how to migrate. Renaming them silently fails.
