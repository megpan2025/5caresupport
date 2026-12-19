# 5caresupport site notes

## Deploy workflow
- Git repo root = this folder. `git add -A && git commit && git push origin main` triggers Cloudflare Pages auto-deploy to https://5caresupport.pages.dev (~1 min).
- Branch: `main`. Never commit secrets.

## Weekly news articles (recurring task)
- **Frequency**: once per week.
- **Topics**: 長照 (long-term care), 輔具 (assistive devices), and **ESG news specifically related to 長照/輔具** (e.g. ESG/CSR in care institutions, assistive-device recycling & carbon reduction) — NOT generic ESG news.
- **Process**: search the past week for relevant Taiwan news → write a Traditional Chinese intro article with source links → publish as a new top-level folder `/slug/index.html`.
- **Template**: copy an existing post (e.g. `ltc-accreditation-reform-2027/index.html`) — keep structure, change slug/title/date/JSON-LD/post ID.
- **On publish, also**:
  1. Add URL to `post-sitemap.xml` (absolute `https://5caresupport.pages.dev/...` locs).
  2. Add a `fc-nc` card at top of `news/index.html` grid (demote previous `is-big`, bump category chip count).
  3. Add a link from the most relevant existing post/page.
  4. If old pages contain now-outdated data, add a link to the new article near that data.
- Keep related-reading/sidebar links consistent (watch for stale slug references).
