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
 *
 * A page's "files" are the sources it is built from. The sitemap dates the
 * page by the last commit that touched any of them (31.12); "lastmod" is the
 * date used where there is no history. Until then seven pages, the home page
 * among them, went out with no date at all.
 *
 * An article whose front matter says "listed: no" is prerendered, so its
 * address keeps working, and is left out of the sitemap (31.12): the site
 * does not link to it from its lists, so the sitemap should not offer it to a
 * search engine as a page worth finding.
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
    out.push({ path: page.path, files: page.files, lastmod: page.lastmod, changefreq: page.changefreq, priority: page.priority });
    if (!page.articles) continue;
    const a = page.articles;
    for (const slug of articleSlugs(root, a.dir)) {
      const file = join(a.dir, `${slug}.md`);
      const fm = frontMatter(readFileSync(join(root, file), "utf8"));
      out.push({
        path: `${page.path}/${slug}`,
        file,
        frontMatterDate: fm.updated || fm.date || undefined,
        sitemap: fm.listed !== "no",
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
 * When a file or folder last changed: the date of the last commit that touched
 * it. A shallow clone (CI's default) has no history, so there an article falls
 * back to its own `updated` or `date`, and a page to its "lastmod". Returns a
 * function from path to date.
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

/**
 * llms.txt (11.12). Until then public/llms.txt was kept by hand, and it listed
 * the English articles and none of the Hebrew ones, though Hebrew is the site's
 * main language. Now the hand-written part stays in public/llms.txt (who, what,
 * price, contact), and the prerender adds a list of every page, built from the
 * <title> and description of the page it has just captured. A new article is
 * listed the day it is published, in the words its own page uses. Pages marked
 * "llms": false in sitePages.json (privacy, accessibility) are left out.
 */
const LLMS_GROUPS = [
  { lang: "he", article: false, heading: "Pages in Hebrew" },
  { lang: "he", article: true, heading: "Articles in Hebrew" },
  { lang: "en", article: false, heading: "Pages in English" },
  { lang: "en", article: true, heading: "Articles in English" },
];

/** The pages llms.txt lists: every listed page but those marked "llms": false. */
export function llmsPages(root, data = loadSitePages(root)) {
  const skip = new Set(data.pages.filter((p) => p.llms === false).map((p) => p.path));
  return listedPages(root, data)
    .filter((p) => !skip.has(p.path))
    .map((p) => ({
      path: p.path,
      article: Boolean(p.file),
      lang: p.path === "/en" || p.path.startsWith("/en/") ? "en" : "he",
    }));
}

const decodeHtml = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** A captured page's title, without the brand after the bar, and its description. */
export function pageSummary(html) {
  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1];
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
  const clean = (s) => decodeHtml(s).replace(/\s+/g, " ").trim();
  return {
    // "<title> | COR-SYS": the part after the bar is the same on every page.
    title: title ? clean(title).replace(/\s\|\s[^|]*$/, "") : "",
    description: description ? clean(description) : "",
  };
}

/**
 * The served llms.txt: the hand-written head, with the page lists put in
 * before its "## Contact" section. `summaries` maps a path to its title and
 * description. A page with neither fails the build, rather than shipping an
 * empty line that tells an engine nothing.
 */
export function buildLlmsTxt(head, pages, summaries, site) {
  // public/llms.txt is checked out with CRLF; the served file is LF throughout.
  head = head.replace(/\r\n/g, "\n");
  const at = head.indexOf("\n## Contact");
  if (at < 0) throw new Error("llms.txt: the head has no '## Contact' section to put the page lists before");
  const blocks = [];
  for (const g of LLMS_GROUPS) {
    const rows = pages.filter((p) => p.lang === g.lang && p.article === g.article);
    if (!rows.length) continue;
    const lines = rows.map((p) => {
      const s = summaries[p.path];
      if (!s || !s.title || !s.description) throw new Error(`llms.txt: no title or description for ${p.path}`);
      const url = `${site}${p.path === "/" ? "/" : `${p.path}/`}`;
      return `- [${s.title}](${url}): ${s.description}`;
    });
    blocks.push(`## ${g.heading}\n\n${lines.join("\n")}\n`);
  }
  return `${head.slice(0, at).trimEnd()}\n\n${blocks.join("\n")}${head.slice(at)}`;
}

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The pages the sitemap names: every listed page but the articles marked "listed: no". */
export function sitemapPages(root, data = loadSitePages(root)) {
  return listedPages(root, data).filter((p) => p.sitemap !== false);
}

/** The latest of several YYYY-MM-DD dates, or undefined when there is none. */
const latest = (dates) => dates.filter(Boolean).sort().pop();

/** The sitemap XML: one address per page, dated by the last change to its sources. */
export function buildSitemap(root, lastmodOf = gitLastmod(root), data = loadSitePages(root)) {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
  for (const p of sitemapPages(root, data)) {
    const loc = `${data.site}${p.path === "/" ? "/" : `${p.path}/`}`;
    const lastmod = p.file
      ? lastmodOf(p.file) || p.frontMatterDate
      : latest((p.files ?? []).map((f) => lastmodOf(f))) || p.lastmod;
    lines.push("  <url>", `    <loc>${escapeXml(loc)}</loc>`);
    if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
    if (p.changefreq) lines.push(`    <changefreq>${p.changefreq}</changefreq>`);
    if (p.priority) lines.push(`    <priority>${p.priority}</priority>`);
    lines.push("  </url>");
  }
  lines.push("</urlset>", "");
  return lines.join("\n");
}
