# Web Pribadi — Roy

A calm, reading-focused personal site — separate from the professional portfolio.
Plain HTML + CSS + a little vanilla JS. **No build step, no dependencies.**

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: intro, "Now" snapshot, recent notes, values, links |
| `now.html` | Living "/now" page — what I'm focused on this month |
| `notes.html` | Index of essays/notes |
| `note-why-i-write.html` | Sample essay (replace with your own) |
| `note-systems-and-stillness.html` | Sample essay (replace with your own) |
| `tinker.html` | Tinker & Life — experiments, reading, routines, hobbies |
| `about.html` | Deeper "behind the screen" bio |

## Preview locally
Open `index.html` directly in a browser, **or** run a tiny local server from this folder:

```powershell
python -m http.server 5173
# then open http://localhost:5173
```

## Build (SEO, RSS, sitemap, OG) — no dependencies
1. Open `site.config.json` and set **`siteUrl`** to your real domain.
2. Run:
   ```powershell
   node build.js
   ```
   It scans `note-*.html` and:
   - injects canonical + OpenGraph + Twitter + JSON-LD (SEO),
   - rebuilds the notes list (Home "Recent" + `notes.html`) and prev/next links,
   - generates `feed.xml` (RSS), `sitemap.xml`, `notes.json`, `robots.txt`.
   Re-run it whenever you add a note or change the domain.
3. OG share image lives at `assets/og.png` (1200×630). Replace it to customize link previews.

## Edit content
- Text lives directly in the HTML files. Look for `<!-- EDIT: ... -->` comments.
- The two essays are **starter templates** — rewrite them in your own voice.
- `now.html` is meant to be updated often (it's the "alive" page).
- Keep personal/sensitive details out. Share what's useful; keep the rest private.

## Add a new note
1. Copy an existing `note-*.html` → e.g. `note-my-new-note.html`.
2. Update the `<title>`, `<meta name="description">`, the `<h1>`, the article date/tags, and the `.prose` body.
3. Run `node build.js` — the card is added to `notes.html` + Home "Recent notes",
   prev/next links update, and `feed.xml` / `sitemap.xml` / `notes.json` regenerate.

## Theme & colors
- Toggle uses the button in the header; preference is saved in `localStorage`.
- Default follows the OS light/dark setting.
- Colors and type are CSS variables at the top of `assets/styles.css`
  (`:root` for light, `html[data-theme="dark"]` for dark). Change `--accent` to re-skin easily.

## Deploy (free options)
- **Netlify**: drag-and-drop this folder at app.netlify.com/drop.
- **GitHub Pages**: push this folder to a repo → Settings → Pages → deploy from branch (root).
- **Vercel**: import the folder as a static project.

No server, no environment variables, no secrets.

## Privacy checklist before publishing
- [ ] No full address, phone number, ID numbers, or family details.
- [ ] No confidential work details (schemas, internal names, customer data).
- [ ] Images don't contain sensitive metadata/data.
- [ ] You're comfortable with everything being public and permanent.

## Customize the bridge to your portfolio
Replace `https://portofolio-roy-nu.vercel.app/` with your portfolio URL everywhere
(header, footer, home, about) if the domain changes.
