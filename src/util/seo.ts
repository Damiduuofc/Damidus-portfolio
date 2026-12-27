import { workData } from "./Data";
import { publicationsData } from "./publicationData";

export const SITE_URL = "https://damiduuofc.dev";
const person = {
  "@type": "Person",
  "@id": "https://damiduuofc.dev/#person",
  "name": "Damidu Abeysinghe",
  "givenName": "Damidu",
  "familyName": "Abeysinghe",
  "alternateName": [
    "Damidu",
    "DDT Abeysinghe",
    "D. D. T. Abeysinghe",
    "Damiduuofc"
  ],
  "url": "https://damiduuofc.dev/",
  "image": "https://damiduuofc.dev/images/about/damidu-portrait.webp",
  "jobTitle": "Full-Stack Developer & UI/UX Designer",
  "email": "hi@damiduuofc.dev",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "LK"
  },
  "knowsAbout": [
    "Full-stack web development",
    "React",
    "Next.js",
    "Node.js",
    "MongoDB",
    "UI/UX design",
    "Artificial intelligence",
    "Computer vision"
  ],
  "award": "Finalist (Top 10), Cre8X 3.0 National Level Inter-University UI/UX Designathon 2026",
  "sameAs": [
    "https://github.com/Damiduuofc",
    "https://www.linkedin.com/in/damidu-abeysinghe/",
    "https://www.instagram.com/damiduuofc"
  ],
  "affiliation": {
    "@type": "CollegeOrUniversity",
    "name": "General Sir John Kotelawala Defence University"
  },
  "telephone": "+94763801234"
};
const website = {
  "@type": "WebSite",
  "@id": "https://damiduuofc.dev/#website",
  "url": "https://damiduuofc.dev/",
  "name": "Damidu Abeysinghe",
  "inLanguage": "en",
  "about": {
    "@id": "https://damiduuofc.dev/#person"
  }
};

const identity = { "@id": person["@id"] };
const pages = {
  "/": ["ProfilePage", "Damidu Abeysinghe"],
  "/projects": ["CollectionPage", "Projects"],
  "/contact": ["ContactPage", "Contact"],
} as const;

export function structuredData(path: keyof typeof pages, title: string, description: string) {
  const [type, name] = pages[path];
  const url = SITE_URL + path;
  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: ["Home", name].map((label, index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: index ? url : person.url,
    })),
  };
  const page = {
    "@type": type, "@id": url + "#page", url, name: title, description, inLanguage: "en",
    isPartOf: { "@id": website["@id"] }, about: identity,
    breadcrumb: path === "/" ? undefined : breadcrumb,
    mainEntity: path !== "/projects" ? identity : {
      "@type": "ItemList", numberOfItems: workData.length,
      itemListElement: workData.map((project, index) => ({
        "@type": "ListItem", position: index + 1,
        item: {
          "@type": "CreativeWork", name: project.title, description: project.description,
          url: project.link, image: SITE_URL + project.image, keywords: project.tools,
          creator: identity,
        },
      })),
    },
  };
  const papers = path === "/" ? publicationsData.map(paper => ({
    "@type": "ScholarlyArticle", "@id": person.url + "#" + paper.id,
    headline: paper.title, description: paper.summary, identifier: paper.paperId,
    author: paper.authors.map(a => a.isMainAuthor ? identity : { "@type": "Person", name: a.name }),
    datePublished: paper.datePublished,
    publisher: { "@type": "Organization", name: paper.publisher },
    isPartOf: { "@type": "CreativeWork", name: paper.conferenceName + " proceedings" },
    keywords: paper.keywords, url: paper.doiLink ?? person.url + "#publications",
    image: paper.photos?.map(photo => SITE_URL + photo.src),
  })) : [];
  return JSON.stringify({
    "@context": "https://schema.org", "@graph": [person, website, page, ...papers],
  }).replace(/</g, "\\u003c");
}
