#!/usr/bin/env node
/**
 * Zero-dependency build script for the personal site.
 *
 * Run:  node build.js
 *
 * It scans note-*.html and:
 *  - injects canonical / OpenGraph / Twitter / JSON-LD between <!-- SEO:START/END -->
 *  - rebuilds the notes list (<!-- NOTES:START/END -->) and recent list (<!-- RECENT:... -->)
 *  - injects prev/next navigation in each note (<!-- PAGENAV:START/END -->)
 *  - generates feed.xml, sitemap.xml, notes.json, robots.txt
 *
 * Set your real domain in site.config.json -> siteUrl before deploying.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
const SITE = String(cfg.siteUrl || "https://example.com").replace(/\/+$/, "");
const OG = SITE + (cfg.ogImage || "/assets/og.png");
const AUTHOR = cfg.author || cfg.siteName || "Roy";

const MARK = {
  seoStart: "<!-- SEO:START -->",
  seoEnd: "<!-- SEO:END -->",
  notesStart: "<!-- NOTES:START -->",
  notesEnd: "<!-- NOTES:END -->",
  recentStart: "<!-- RECENT:START -->",
  recentEnd: "<!-- RECENT:END -->",
  pnStart: "<!-- PAGENAV:START -->",
  pnEnd: "<!-- PAGENAV:END -->"
};

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s, "utf8");
const exists = (f) => fs.existsSync(path.join(ROOT, f));

function strip(s) {
  return String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function decode(s) {
  return strip(s)
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
}
function esc(s) {
  return decode(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function pageUrl(file) {
  return file === "index.html" ? SITE + "/" : SITE + "/" + file;
}
function setBlock(html, start, end, inner) {
  const i = html.indexOf(start);
  if (i === -1) return html;
  const j = html.indexOf(end, i + start.length);
  if (j === -1) return html;
  return html.slice(0, i + start.length) + "\n" + inner + "\n" + html.slice(j);
}
function metaContent(html, name) {
  const m = html.match(new RegExp('<meta\\s+name="' + name + '"\\s+content="([^"]*)"', "i"));
  return m ? m[1] : "";
}
function titleOf(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? decode(m[1]) : "";
}
function h1Of(html) {
  const dm = html.match(/<h1[^>]*data-title="([^"]*)"[^>]*>/i);
  if (dm) return decode(dm[1]);
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  return m ? decode(m[1]) : "";
}
function timeOf(html) {
  const m = html.match(/<time[^>]*datetime="([^"]*)"[^>]*>/i);
  return m ? m[1] : "";
}
function tagOf(html) {
  const m = html.match(/<span class="tag">([\s\S]*?)<\/span>/i);
  return m ? decode(m[1]) : "";
}
function proseOf(html) {
  const m = html.match(/<div class="prose[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  return m ? m[1] : "";
}
function firstParagraph(html) {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return m ? decode(m[1]) : "";
}
function minutes(html) {
  const words = strip(proseOf(html)).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

// ---------- Discover notes ----------
const files = fs.readdirSync(ROOT).filter((f) => /^note-.*\.html$/i.test(f));
const notes = files.map((file) => {
  const html = read(file);
  return {
    file,
    title: titleOf(html),
    h1: h1Of(html) || titleOf(html),
    desc: decode(metaContent(html, "description")),
    datetime: timeOf(html),
    tag: tagOf(html),
    minutes: minutes(html),
    excerpt: decode(metaContent(html, "description")) || firstParagraph(html)
  };
}).sort((a, b) => (b.datetime || "").localeCompare(a.datetime || ""));

// ---------- Builders ----------
function seoBlock(file, info) {
  const url = pageUrl(file);
  const isNote = /^note-/.test(file);
  const type = isNote ? "article" : "website";
  const robots = file === "404.html" ? "noindex,follow" : "index,follow";
  const title = info.title || cfg.siteName;
  const desc = info.desc || cfg.description;
  let ld;
  if (isNote) {
    ld = {
      "@context": "https://schema.org", "@type": "BlogPosting",
      headline: info.h1 || title, datePublished: info.datetime || undefined,
      author: { "@type": "Person", name: AUTHOR }, description: desc,
      url, image: OG, mainEntityOfPage: url
    };
  } else {
    ld = {
      "@context": "https://schema.org", "@type": "Person", name: AUTHOR,
      url: SITE, image: OG,
      sameAs: [cfg.github, cfg.linkedin, cfg.portfolio].filter(Boolean)
    };
  }
  return [
    `<link rel="canonical" href="${url}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="alternate" type="application/rss+xml" title="Notes — ${esc(cfg.siteName)}" href="${SITE}/feed.xml">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${esc(cfg.siteName)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${OG}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${OG}">`,
    `<script type="application/ld+json">${JSON.stringify(ld)}</script>`
  ].join("\n");
}

function card(n) {
  return `<a class="card" href="${n.file}">
            <div class="meta">Essay · ${n.minutes} min read${n.tag ? " · " + esc(n.tag) : ""}</div>
            <h3>${esc(n.h1)}</h3>
            <p>${esc(n.excerpt)}</p>
          </a>`;
}

function pagenav(i) {
  const newer = notes[i - 1];
  const older = notes[i + 1];
  let html = '<nav class="pagenav" aria-label="More notes">';
  html += newer
    ? `<a class="pagenav__link" href="${newer.file}"><span>← Newer</span><strong>${esc(newer.h1)}</strong></a>`
    : "<span></span>";
  if (older) {
    html += `<a class="pagenav__link pagenav__link--next" href="${older.file}"><span>Older →</span><strong>${esc(older.h1)}</strong></a>`;
  }
  html += "</nav>";
  return html;
}

function rfc822(dateStr) {
  const d = new Date((dateStr || "") + "T09:00:00Z");
  return isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

// ---------- Process HTML pages ----------
const pages = fs.readdirSync(ROOT).filter((f) => /\.html$/i.test(f));
let changed = 0;

for (const file of pages) {
  let html = read(file);
  const before = html;

  if (html.includes(MARK.seoStart)) {
    const info = {
      title: titleOf(html),
      desc: decode(metaContent(html, "description")),
      h1: h1Of(html),
      datetime: timeOf(html)
    };
    html = setBlock(html, MARK.seoStart, MARK.seoEnd, seoBlock(file, info));
  }

  if (file === "notes.html" && html.includes(MARK.notesStart)) {
    html = setBlock(html, MARK.notesStart, MARK.notesEnd, notes.map(card).join("\n"));
  }

  if (file === "index.html" && html.includes(MARK.recentStart)) {
    html = setBlock(html, MARK.recentStart, MARK.recentEnd, notes.slice(0, 2).map(card).join("\n"));
  }

  const ni = notes.findIndex((n) => n.file === file);
  if (ni !== -1 && html.includes(MARK.pnStart)) {
    html = setBlock(html, MARK.pnStart, MARK.pnEnd, pagenav(ni));
  }

  if (html !== before) { write(file, html); changed++; }
}

// ---------- feed.xml ----------
const feedItems = notes.map((n) => [
  "    <item>",
  `      <title>${esc(n.h1)}</title>`,
  `      <link>${pageUrl(n.file)}</link>`,
  `      <guid isPermaLink="true">${pageUrl(n.file)}</guid>`,
  `      <description>${esc(n.excerpt)}</description>`,
  `      <pubDate>${rfc822(n.datetime)}</pubDate>`,
  "    </item>"
].join("\n")).join("\n");

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Notes — ${esc(cfg.siteName)}</title>
    <link>${SITE}/notes.html</link>
    <description>${esc(cfg.description)}</description>
    <language>${cfg.language || "en"}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${feedItems}
  </channel>
</rss>
`;
write("feed.xml", feed);

// ---------- sitemap.xml ----------
const sitemapFiles = ["index.html", "now.html", "notes.html", "tinker.html", "philosophy.html", "about.html"]
  .concat(notes.map((n) => n.file));
const sitemapUrls = sitemapFiles.map((file) => {
  const note = notes.find((n) => n.file === file);
  const lastmod = note && note.datetime ? `<lastmod>${note.datetime}</lastmod>` : "";
  return `  <url><loc>${pageUrl(file)}</loc>${lastmod}</url>`;
}).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls}
</urlset>
`;
write("sitemap.xml", sitemap);

// ---------- notes.json ----------
const notesJson = notes.map((n) => ({
  title: n.h1, file: n.file, url: pageUrl(n.file),
  date: n.datetime, tag: n.tag, excerpt: n.excerpt, minutes: n.minutes
}));
write("notes.json", JSON.stringify(notesJson, null, 2));

// ---------- robots.txt ----------
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`✓ Build complete`);
console.log(`  notes: ${notes.length}  |  pages updated: ${changed}`);
console.log(`  generated: feed.xml, sitemap.xml, notes.json, robots.txt`);
if (SITE === "https://example.com") {
  console.log(`  ⚠ Set your real domain in site.config.json (siteUrl) and re-run: node build.js`);
}
