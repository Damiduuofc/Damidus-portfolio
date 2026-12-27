import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { workData } from "./src/util/Data";

import { SITE_URL, structuredData } from "./src/util/seo";
import { publicationsData } from "./src/util/publicationData";

const portfolioText = [
  "# Damidu Abeysinghe",
  "Full-stack developer and UI/UX designer in Sri Lanka. Information Systems undergraduate at General Sir John Kotelawala Defence University.",
  SITE_URL + "/",
  "## Projects",
  SITE_URL + "/projects",
  ...workData.map(p => [`### ${p.title}`, p.description, p.tools, p.link].join("\n")),
  "## Research",
  SITE_URL + "/#publications",
  ...publicationsData.map(p => [
    `### ${p.title}`, p.authors.map(a => a.name).join(", "), p.conferenceName,
    p.publicationDate, p.paperId, p.summary, p.doiLink,
  ].filter(Boolean).join("\n")),
  "## Contact",
  SITE_URL + "/contact",
  "hi@damiduuofc.dev",
].join("\n\n") + "\n";

const schemaTag = /<script type="application\/ld\+json" id="page-schema">[\s\S]*?<\/script>/;


const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type PageHead = { title: string; description: string; path: "/" | "/projects" | "/contact" };

// Swaps the home page's head values for a route's own, so crawlers and link
// previews see the right title/description/canonical before any JS runs
const withHead = (html: string, { title, description, path }: PageHead) => {
  const url = `${SITE_URL}${path}`;
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  return html
    .replace(schemaTag, () => `<script type="application/ld+json" id="page-schema">${structuredData(path, title, description)}</script>`)
    .replace('property="og:type" content="profile"', 'property="og:type" content="website"')
    .replace(/\s*<meta property="profile:[^>]+>/g, "")
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`);
};

const withNoscript = (html: string, body: string) =>
  html.replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>\n${body}\n    </noscript>`);

// Writes static HTML for each non-home route (projects.html, served at
// /projects via cleanUrls) and a 404.html that Vercel returns with a real 404
const staticRoutes = (): Plugin => ({
  name: "static-routes",
  configureServer(server) {
    server.middlewares.use("/llms-full.txt", (_req, res) => {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end(portfolioText);
    });
  },
  transformIndexHtml(html) {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? "Damidu Abeysinghe";
    const description = html.match(/name="description"\s+content="([^"]*)"/)?.[1] ?? "";
    return html.replace(schemaTag, () => `<script type="application/ld+json" id="page-schema">${structuredData("/", title, description)}</script>`);
  },
  enforce: "post",
  generateBundle(_options, bundle) {
    const entry = bundle["index.html"];
    if (entry?.type !== "asset") return;
    const home = String(entry.source);
    this.emitFile({ type: "asset", fileName: "llms-full.txt", source: portfolioText });

    const projectsHead: PageHead = {
      title: "All Projects | Damidu Abeysinghe",
      description:
        "Web applications, websites and UI/UX case studies by Damidu Abeysinghe, built with React, Next.js, Node.js, Express and MongoDB.",
      path: "/projects",
    };
    const projectList = workData
      .map(
        (p) =>
          `          <li>${p.link ? `<a href="${escapeHtml(p.link)}">${escapeHtml(p.title)}</a>` : escapeHtml(p.title)} — ${escapeHtml(p.description)} ${escapeHtml(p.tools)}.</li>`
      )
      .join("\n");
    let projects = withHead(home, projectsHead);
    projects = withNoscript(
      projects,
      `      <main style="max-width: 720px; margin: 60px auto; padding: 0 20px; color: #eae5ec; font-family: sans-serif">
        <p><a href="/">Home</a> › Projects</p>
        <h1>All Projects</h1>
        <p>Development and design by Damidu Abeysinghe. <a href="/contact">Contact me</a></p>
        <ul>
${projectList}
        </ul>
      </main>`
    );
    this.emitFile({ type: "asset", fileName: "projects.html", source: projects });

    const contact = withHead(home, {
      title: "Contact | Damidu Abeysinghe",
      description: "Contact Damidu Abeysinghe about web development, design, research and collaboration.",
      path: "/contact",
    });
    this.emitFile({
      type: "asset",
      fileName: "contact.html",
      source: withNoscript(contact, `<main style="color:white">
        <h1>Contact Damidu Abeysinghe</h1>
        <a href="mailto:hi@damiduuofc.dev">hi@damiduuofc.dev</a>
        <a href="tel:+94763801234">+94 76 380 1234</a>
        <a href="/">Home</a> · <a href="/projects">Projects</a>
      </main>`),
    });

    let notFound = withHead(home, {
      title: "Page not found | Damidu Abeysinghe",
      description: "This page doesn't exist. Head back to Damidu Abeysinghe's portfolio.",
      path: "/",
    });
    notFound = notFound
      .replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/, "$1noindex$2")
      .replace(/\s*<link\s+rel="canonical"[^>]*>/, "")
      .replace(schemaTag, "");
    notFound = withNoscript(
      notFound,
      `      <main style="max-width: 720px; margin: 60px auto; padding: 0 20px; color: #eae5ec; font-family: sans-serif">
        <h1>Page not found</h1>
        <p><a href="/">Back to Damidu Abeysinghe's portfolio</a></p>
      </main>`
    );
    this.emitFile({ type: "asset", fileName: "404.html", source: notFound });
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), staticRoutes()],
});
