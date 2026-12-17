# Roadmap: approved SEO corrections
- [x] Add crawler rules allowing public discovery and referencing the journal sitemap
- [x] Add a public-page sitemap generator, excluding private and noindex screens
- [x] Verify generated XML, served files, regression tests and build checks (73 tests passed)

# Roadmap: live weather and visible cycle import
- [x] Replace generated weather with validated live weather and explicit location capture
- [x] Keep manual cycle entry unchanged and expose the existing CSV importer beside it
- [x] Test weather values, failure/permission handling, and phone/desktop import visibility

# Roadmap: press-kit review corrections
- [x] Correct daily sleep copy, product naming, fictional triggers and Busy medicine-use consistency
- [x] Separate medicine from other management and retain the full medicine-counter disclaimer in captures
- [x] Re-capture high-resolution screens, focused crops, signup, public maps, clinician page and recordings
- [x] Remove duplicate assets, update manifest descriptions/counts, inspect every output and rebuild the ZIP
- [x] Run focused tests and verify the corrected press-kit flow

# Roadmap: real-screen press kit
- [x] Reconcile /demo lookalike assets with the missing real-screen capture matrix
- [x] Add read-only ?demo=1 fixtures to real signed-in screens without database access
- [x] Cover all six log steps, weather/cycle, dashboard, analysis, export, AI Premium Report and profile
- [x] Capture phone/desktop PNGs and tight crops, sample-report sections and clinic-sheet PDF
- [x] Update /press-kit manifest and noindex previews with exact text and scenario metadata
- [x] Open and inspect every asset; verify labels, contrast, fictional data and no medicine brand names
- [x] Run tests and verify the central demo/capture flows on phone and desktop

# Roadmap: new skull map
- [x] Area mapping + checks; region field added and filled for saved areas
- [x] Draw back-of-head and neck view (left/right/center back of head, neck)
- [x] Swap in new front map with layered brushing, keep tabs and order numbers
- [x] Labels, dashboard breakdown, area order, insights, exports, AI report read the mapping
- [ ] Signed-in map run on phone and desktop (blocked: none of the three nominated emails currently has an account)

# Roadmap: direct traffic
- [x] Public pain-map trial with per-area draft and explicit signed-in save handoff
- [x] Clearly labelled sample doctor report page and sample-only PDF
- [x] Clinician reference page, PDF QR/footer and dashboard sharing controls
- [x] Automated tests and public phone/desktop browser verification
- [ ] Signed-in draft save, dashboard sharing and real PDF checks (blocked: no account for the requester or nominated test emails)

# Roadmap: trust and measurement
- [x] Privacy policy states campaign tags, pages and tracking steps are counted without names, emails or health details
- [x] Policies readable by visitors before signup (signup consent links to them) and by signed-in readers without a redirect
- [x] Campaign counters per post at /post-results, admin-only
- [ ] Admin role confirmed for the owner's account, then /post-results opened (blocked: owner has no account yet)
- [ ] Fresh signup at /signup checked end-to-end: account, welcome email, landing-page sequence (blocked: needs a real signup)

# Roadmap: Meta tracking removal and accurate privacy wording
- [x] Meta Pixel, PageView and CompleteRegistration removed from the Journal; Meta hosts removed from the page security policy
- [x] No server-side Meta sending found (functions, secrets, database)
- [x] Published on 17 December 2026; live checks found no Meta requests
- [x] Explain anonymous visit counts, click choices, browser storage, the required hosting cookie and the absence of advertising tags
- [ ] Owner to confirm in Meta Events Manager: Automatic Advanced Matching and dataset review (not checkable from here)

