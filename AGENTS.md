# Engineering Core — agent entry

Read [README.md](README.md) for the adoption procedure, [ENGINEERING-CORE.md](ENGINEERING-CORE.md) for the engineering rules, and [PORTABILITY.md](PORTABILITY.md) for capability inventory, task continuity, evidence, tests and updates.

- A request to read this repository is not permission to modify a target project. When adoption is authorized, inspect the target project's existing rules and facilities first; merge only missing, compatible capabilities. Preserve professional role, design decisions and data boundaries.
- Keep ordinary questions lightweight. Before implementation, inspect existing code and relevant mature implementations; verify meaningful assumptions. Before bug fixes, trace origin and upstream fixes. Reevaluate after two failures of one mechanism and stop that mechanism after three.
- Use actual test and tool evidence. Before switching tasks, save the old task's evidence, status, failure count and next action in its existing ledger. Do not claim unexecuted deployment.
- For checker development, checker.html is currently the canonical portable artifact; checker-core.mjs is its generated pure-function export. Preserve and rerun the built-in tests; do not edit the two copies independently.
- Keep project data, credentials, private links and raw logs out of publications. Draft features and adapters must be marked unverified; do not enable global hooks or adjust permissions without appropriate authorization.
