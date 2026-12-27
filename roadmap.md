# Admin Turnstile integration
- [x] Confirm admin-only scope and custom-domain-only hostnames.
- [x] Collect the existing widget secret securely.
- [x] Add admin sign-in widget and server-side token verification without changing other actions.
- [x] Test rejection rules, widget lifecycle, and preview behavior; deploy the existing admin function.
- [ ] Validate successful sign-in and single-use replay rejection with a fresh real token on the custom domain (requires the deployed site and administrator).

# Android app website presentation
- [x] Add a mobile-friendly Android showcase and installation guidance to the homepage.
- [x] Check the presentation on desktop and phone.
- [x] Connect the homepage download to admin-managed APK uploads or direct links.
- [ ] Verify the owner's real APK download after it is uploaded or linked in the admin panel (requires the owner).

# Admin Android downloads
- [x] Add secure stored Android download settings and admin-authorized APK uploads.
- [x] Add admin upload/link controls and connect the homepage download.
- [x] Test download rules, admin controls, and public presentation with isolated fixtures; deploy the handler and check live unauthorized rejection.

# Real live download counter
- [x] Add zero-based, server-recorded download starts and private idempotent event tracking.
- [x] Add a live public counter with honest metric labels and unavailable states.
- [ ] Test counting rules and live updates; deploy and verify the handler.
