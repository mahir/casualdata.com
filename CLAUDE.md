# CLAUDE.md

casualdata.com is **casualdata daily**: one interactive data visualization a day, each on its own dated page (`/YYYY-MM-DD/`), plus the finished archive of casualdata's 2007–2011 art projects (`/work/` and the project folders). New work goes to daily. The archive is kept intact and only carries the shared name and logo.

Every page is static HTML. There is no build system, package manager or linter.

## Read the file for the job

| Job | Read |
|---|---|
| Make or change a day, its films or its Instagram post | [NEXT.md](NEXT.md) |
| Anything a reader sees on a daily page, the home page or in `kit/` | [DESIGN.md](DESIGN.md) |
| An archive page (`/work/`, a project folder, `extra/`, `css/`, `js/`) | [DESIGN-archive.md](DESIGN-archive.md); its last section says where each project's files come from |
| What the site is for, and the user's decisions | `PRODUCT.md`, on the user's Mac only |
| The nightly tasks that make each day | `.daily/loops/README.md`, on the user's Mac only |

If two files disagree, the later dated decision by the user wins. Correct the other file in the same change.

**Three things are git-ignored, so a cloud session doesn't have them:** `PRODUCT.md`, `.daily/` (the nightly playbooks, tools, notes and films) and `.impeccable/` (design working files and the script that draws the logo). Pages would publish them if they were committed, so never commit them. Without `PRODUCT.md`, use the dated decisions in NEXT.md and DESIGN.md, and say that you could not read it.

## Before you push

**A push to `main` is live at once**, even if the check fails.

1. **Shared code goes through a pull request:** `kit/`, `tools/`, `css/`, `js/`. Every published day loads the same `kit/` code, so one change can break an old day. The nightly tasks commit a day's own files straight to `main`.
2. **Run `python3 tools/seo.py`** after any change to a day, `kit/`, or a page's title or description. It writes the `<!-- seo -->` blocks, the static home grid, `sitemap.xml`, `robots.txt`, `feed.xml` and `llms.txt`, and stamps script and stylesheet addresses with a content hash (`?v=…`). Never edit those by hand. It dates the sitemap from the git history, so in a shallow clone first run `git fetch --filter=blob:none --unshallow origin main`.
3. **Run `node tools/check-site.js`** (about half a minute). It opens every page at phone and desktop size. On the user's Mac put `NODE_PATH=.daily/node_modules` in front. GitHub runs it on every pull request and every push to `main`.
4. **Look at the page** at 390 px and on a desktop, with `?theme=light` and `?theme=dark`. The check can't see overlapping labels or a wrong number.

**Mind the scheduled tasks on the user's Mac** (New York time). They work in the main checkout, `/Users/mahir/code/casualdata.com`: the day is made from about 21:00 and published just after midnight; the Instagram extra is made from 09:00; the day is posted to Instagram at 12:00 and the extra at 19:00; the afternoon review runs at 14:00. Don't edit `.daily/loops/`, or leave half-finished work in that checkout, while they run. Never revert, stash or commit changes there that you didn't make.

## Previewing

```bash
python3 -m http.server 8000          # from the repo root, because pages use root-absolute paths
```

`.claude/launch.json` has the same server on ports 8731 and 8732 for the app's preview pane. The server sends no cache headers, so reload the stylesheet after a CSS change before you measure or take a screenshot.

## Layout

- `/index.html`: the front page, a grid of every day.
- `/YYYY-MM-DD/`: a day (`index.html`, `viz.js`, `data.js` and its rendered images). `/2026-11-03/` is the layout to copy.
- `kit/`: the code every day shares. `kit/days.js` is the list of days.
- `tools/`: `seo.py`, `cards.js` (a day's images), `check-site.js`, `instagram.js`, `film-upload.sh`, `heart/` (the like button's Worker).
- `/work/index.html`: the 2007–2011 homepage. `/next/` only redirects to `/`.

## Hosting

GitHub Pages serves the root of `main` from the **public** repo `github.com/mahir/casualdata.com`. `CNAME` sets the domain; Cloudflare is the registrar and DNS host.

- Keep `.nojekyll`. Without it Pages drops every folder whose name starts with `_`.
- Pages only serves files: no server-side code or redirects. `/404.html` answers for every path, so it uses root-absolute addresses.
- Everything a page loads must be `https://` or local, and a day loads nothing from another site (its films come from `media.casualdata.com`).
- **Large media stays out of git**, because Pages caps a site at 1 GB:
  - Archive videos, TIFFs and big PDFs, and the Instagram reels, are assets of the `media` GitHub Release: `https://github.com/mahir/casualdata.com/releases/download/media/<file>`. Names there are flat, so each must be unique.
  - A day's two page films are in the Cloudflare R2 bucket `casualdata-media`, served at `https://media.casualdata.com/<date>/` and uploaded with `tools/film-upload.sh <date>`. Safari won't play a release asset in a `<video>`.

## Services

Two services count readers. Both work only on `casualdata.com` and never in an automated browser, so previews and checks count nothing.

- **Reader counter:** Cloudflare Web Analytics. `tools/seo.py` writes it into every page it handles; its token is public. The numbers are in the Cloudflare dashboard under Analytics, Web analytics.
- **The heart:** a private like on every day. `kit/cd.js` sends it to a Cloudflare Worker at `heart.casualdata.com` (`tools/heart/`), which stores it in the D1 database `casualdata-hearts`. Readers never see a count; `tools/heart/hearts.sh` prints them. Deploy with `npx wrangler@4.168.0 deploy` from `tools/heart/`. The sign-in is on the user's Mac.

## Never

- Never read out, quote or copy into the repo anything from `~/code/casualdata-attic/` on the user's Mac: it holds an old database password and a log of customer orders. `.gitignore` lists those paths as a guard, so leave them there.
- Never publish `socialbits/_data/books/` or `socialbits/_data/papers/`: they are other people's copyrighted PDFs.
- Never commit a token. The Instagram token exists only as a repository secret.
- Never change the archive's text beyond typos and broken links.

## Words

- Write the user's name as "Mahir Yavuz", never with a middle name or initial. Leave addresses such as `mahirmyavuz.com` as they are.
- Pages under `extra/` are in Turkish and the rest are in English. Keep each page's language.
