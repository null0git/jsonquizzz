# Learn Platform + Admin Panel

A large addition that turns JsonQuizzz into a hybrid learn+quiz platform. Plan is grouped by phase so it can ship incrementally.

## 1. Data model (Supabase)

New tables (all in `public`, with proper GRANTs + RLS):

- `courses` — title, slug, description, thumbnail_url, banner_url, difficulty, duration_minutes, tags[], categories[], author_name, status (`draft|published|hidden`), is_featured, prerequisites (jsonb: required course ids, min score), enforce_prerequisites bool, materials jsonb, sort_order, created_at, updated_at.
- `course_modules` — course_id, title, description, sort_order.
- `lessons` — module_id, title, content_type (`markdown|html|text`), content (text), embedded_quiz (jsonb, optional, uses existing JsonQuizzz schema), video_url, sort_order.
- `course_ratings` — course_id, student_name, email, rating (1–5), feedback, created_at. (Same privacy model as existing `ratings`.)
- `admin_credentials` — single-row table holding email, username, password_hash (bcrypt via pgcrypto), updated_at. Seeded with the credentials provided. Only service role can read; updates go through an edge function.

RLS:
- `courses`, `course_modules`, `lessons`: public SELECT only when `status='published'` (courses) / parent published. No public write — all writes via `admin-*` edge functions using service role + admin auth.
- `course_ratings`: insert with validation policy (like existing `ratings`); public view via `course_ratings_public` view (no email) using `security_invoker`.
- `admin_credentials`: no public access.

Progress is **local-only** (per requirement) — stored in `localStorage` keyed by course/lesson id. No DB table for progress.

## 2. Admin panel (`/forrealbro`)

- Custom login form (email or username + password). No Supabase Auth — credentials live in `admin_credentials`, verified by `admin-login` edge function which returns a signed session token (JWT signed with a server secret) stored in `localStorage` (`admin_session`, 7-day expiry).
- All admin writes (create/edit/delete/reorder course, module, lesson; toggle status; change credentials) go through `admin-*` edge functions that verify the session token before using the service role client.
- UI sections: Dashboard, Courses list (with status toggles, hide/unhide, publish/unpublish, delete, drag-reorder), Course editor (metadata, banner/thumbnail upload, prerequisites picker, materials, tags), Module/Lesson manager (nested, drag-reorder, expand/collapse), Lesson editor with rich content editor + optional embedded quiz JSON, Settings (change admin email/username/password).
- Modern responsive UI using existing shadcn components + design tokens.

## 3. Storage

New public Supabase storage bucket `course-media` for thumbnails, banners, lesson images. Admin edge function issues signed upload URLs.

## 4. Public Learn experience

- New `/learn` route: search bar, filters (category, difficulty, rating, tags), sections (Featured, Recently added, Popular by rating count), card grid.
- `/learn/:slug` course detail: banner, thumbnail, description, difficulty, duration, rating, prerequisites (with met/unmet indicators based on local progress), module list (expand/collapse, completion ticks), Start/Continue button, ratings list + submit form, "Download PDF" button.
- `/learn/:slug/lesson/:lessonId` learning view: sticky lesson nav top bar, sidebar module/lesson navigator (collapsible on mobile), main content area renders markdown/HTML safely (DOMPurify) with KaTeX math, code blocks (highlight.js, lazy), tables, images, YouTube embeds (lazy iframe). Embedded quizzes render via existing `QuizPlayer` in inline mode with results stored locally. Prev/Next lesson buttons, mark-complete on scroll-end or quiz pass.
- Progress: `localStorage` map `{ courseId: { lessons: {id: completed}, lastLessonId, percent } }`. Powers Continue button and progress bars.

## 5. PDF export

`Download as PDF` for course or module:
- Cover page: thumbnail as background, title, author, difficulty, duration, tags, description (overlay with contrast).
- Body: each lesson rendered (markdown → HTML → PDF via `pdf-lib`/`jspdf` + html). Videos rendered as "Video: <youtube link>" clickable link. Math kept as plain text fallback. Generated client-side.

## 6. Security

- Sanitize all user-rendered HTML with DOMPurify before render.
- Validate lesson JSON quizzes against existing quiz validator.
- Admin endpoints verify HMAC-signed session token server-side.
- Rate-limit admin login attempts via existing rate-limit pattern (`admin_login_rate_limits` table, 5/hour/IP).
- Course rating insertion validated (length + range), email never exposed.

## 7. Routes & nav

- Add `Learn` link in main nav (Index page + footer + any sidebar) using standard `<a>` tags for SEO crawlability.
- New routes in `App.tsx`: `/learn`, `/learn/:slug`, `/learn/:slug/lesson/:lessonId`, `/forrealbro`, `/forrealbro/*` (nested admin pages).
- Add SEO metadata + sitemap entries for `/learn` and per-published-course pages (server-rendered sitemap generated on demand or static for now; add a `/sitemap-courses.xml` edge function returning live list).

## 8. Compatibility

- Reuse existing `QuestionRenderer`, `MathText`, `GraphRenderer`, `quiz-validator`, KaTeX, code highlighting.
- No changes to existing quiz flows.
- Existing JSON schema versions remain supported.

## Technical notes

- New deps: `dompurify`, `bcryptjs` (edge function), `marked` or `react-markdown` + `rehype-sanitize`, `@dnd-kit/core` for drag reorder, `jspdf` + `html2canvas` (or extend existing `pdf-export.ts`).
- Edge functions: `admin-login`, `admin-session-verify` (shared util), `admin-courses` (CRUD), `admin-modules` (CRUD), `admin-lessons` (CRUD), `admin-upload-url`, `admin-update-credentials`, `submit-course-rating`, `sitemap-courses`.
- Admin password stored as bcrypt hash. Initial seed: insert row with bcrypt hash of `AmirKali@46`.
- Session JWT signed with new secret `ADMIN_SESSION_SECRET` (auto-generated, added via secrets tool).
- Files added: `src/pages/Learn.tsx`, `src/pages/CourseDetail.tsx`, `src/pages/LessonView.tsx`, `src/pages/admin/*` (Login, Layout, Dashboard, Courses, CourseEditor, Lessons, Settings), `src/components/learn/*`, `src/components/admin/*`, `src/lib/admin-session.ts`, `src/lib/course-progress.ts`, `src/lib/course-pdf.ts`, `src/lib/sanitize.ts`.

## Phasing

This is large. Recommended ship order, one approval at a time:

1. **Phase 1** — DB schema, storage bucket, admin auth + login page, admin Courses CRUD UI.
2. **Phase 2** — Modules + Lessons CRUD, lesson rich content editor, embedded quiz support.
3. **Phase 3** — Public `/learn` discovery + course detail + lesson view + local progress.
4. **Phase 4** — Ratings, PDF export, SEO/sitemap, perf/lazy loading polish.

Reply to confirm the plan (and whether to proceed phase-by-phase or all at once).
