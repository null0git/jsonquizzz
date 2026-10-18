# Architecture rules
- Serve embedded quizzes on `/embed/:quizId` using the shared quiz loader and existing question renderer; isolate presentation from the full-site experience to preserve quiz compatibility.
- Keep iframe framing permissions limited to `/embed/` in external hosting configuration; normal site pages must remain protected against third-party framing.