/**
 * The site's one list of pages, src/data/sitePages.json, and everything that is
 * derived from it: the routes the prerender captures and the sitemap.
 *
 * Before 6.12 the same list was kept by hand in three places (App.tsx, this
 * script's ROUTES and public/sitemap.xml), and nothing checked that they agreed.
 * Now a new page is one entry in the JSON plus its <Route> in App.tsx, and
 * src/lib/sitePages.test.ts fails when those two disagree.
 *
 * A page with "articles" has one more page per markdown file in that folder,
 * at <path>/<file name>. Pages with "listed": false are routed in the app but
 * are neither prerendered nor in the sitemap.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

export function loadSitePages(root) {
  return JSON.parse(readFileSync(join(root, "src", "data", "sitePages.json"), "utf8"));
}

/** The markdown file names (without .md) in an articles folder, sorted. */
export function articleSlugs(root, dir) {
  const full = join(root, dir);
  if (!existsSync(full)) return [];
  return readdirSync(full)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .sort();
}

/** The fields of a markdown file's front matter that the sitemap needs. */
export function frontMatter(text) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const fields = {};
  if (!block) return fields;
  for (const line of block[1].split(/\r?\n/)) {
    const m = /^([A-Za-z_]+):\s*(.*)$/.exec(line);
    if (m) fields[m[1]] = m[2].trim();
  }
  return fields;
}

/** Every listed page, articles included, in list order. */
export function listedPages(root, data = loadSitePages(root)) {
  const out = [];
  for (const page of data.pages) {
    if (page.listed === false) continue;
    out.push({ path: page.path, lastmod: page.lastmod, changefreq: page.changefreq, priority: page.priority });
    if (!page.articles) continue;
    const a = page.articles;
    for (const slug of articleSlugs(root, a.dir)) {
      const file = join(a.dir, `${slug}.md`);
      const fm = frontMatter(readFileSync(join(root, file), "utf8"));
      out.push({
        path: `${page.path}/${slug}`,
        file,
        frontMatterDate: fm.updated || fm.date || undefined,
        changefreq: a.changefreq,
        priority: fm.section ? a.priority : a.priorityOutsideSections ?? a.priority,
      });
    }
  }
  return out;
}

/** The routes the prerender captures. */
export function prerenderRoutes(root) {
  return listedPages(root).map((p) => p.path);
}

/**
 * When each article last changed: the date of the last commit that touched its
 * file. A shallow clone (CI's default) has no history, so there it falls back to
 * the article's own `updated` or `date`. Returns a function from file to date.
 */
export function gitLastmod(root) {
  let shallow = true;
  try {
    shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], { cwd: root, encoding: "utf8" }).trim() !== "false";
  } catch {
    shallow = true;
  }
  if (shallow) return () => undefined;
  return (file) => {
    try {
      const d = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { cwd: root, encoding: "utf8" }).trim();
      return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : undefined;
    } catch {
      return undefined;
    }
  };
}

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The sitemap XML for every listed page. */
export function buildSitemap(root, lastmodOf = gitLastmod(root), data = loadSitePages(root)) {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
  for (const p of listedPages(root, data)) {
    const loc = `${data.site}${p.path === "/" ? "/" : `${p.path}/`}`;
    const lastmod = p.file ? lastmodOf(p.file) || p.frontMatterDate : p.lastmod;
    lines.push("  <url>", `    <loc>${escapeXml(loc)}</loc>`);
    if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
    if (p.changefreq) lines.push(`    <changefreq>${p.changefreq}</changefreq>`);
    if (p.priority) lines.push(`    <priority>${p.priority}</priority>`);
    lines.push("  </url>");
  }
  lines.push("</urlset>", "");
  return lines.join("\n");
}
