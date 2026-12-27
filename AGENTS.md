# Architecture rules
- Serve embedded quizzes on `/embed/:quizId` using the shared quiz loader and existing question renderer; isolate presentation from the full-site experience to preserve quiz compatibility.
- Keep iframe framing permissions limited to `/embed/` in external hosting configuration; normal site pages must remain protected against third-party framing.
- Gate admin login with Turnstile Siteverify in the existing admin-api handler; keep other actions on their current session authentication. Verification must require the expected action and approved hostnames, with no preview bypass.
- Manage Android downloads through the existing admin-api session checks; upload APKs to private storage using scoped signed resumable uploads and issue public download URLs only for enabled saved releases, so unpublished files remain private.
- Count Android download starts only in the delivery handler after URL preparation, using an atomic service-only idempotent RPC and a public aggregate Realtime subscription; never treat the count as unique users or confirmed file transfers.
