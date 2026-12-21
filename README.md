# Damidu Abeysinghe · Portfolio

[Visit my portfolio](https://damiduuofc.dev/) · [Browse all projects](https://damiduuofc.dev/projects)

I’m Damidu Abeysinghe, a full-stack developer and UI/UX designer based in Sri Lanka. This site brings together my web applications, design case studies, and AI research, which I publish as DDT Abeysinghe.

The homepage highlights selected projects, hackathons, and volunteer work. In the publications section, you can open a paper’s details and copy its citation. The [projects page](https://damiduuofc.dev/projects) lets you filter the full collection by category.

## Run locally

With Node.js 22 and npm installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the code with ESLint. |
| `npm run build` | Run TypeScript checks and build the site into `dist/`. |
| `npm run preview` | Serve the latest build locally. Run the build first. |

## How the site is organized

The site uses React, TypeScript, and Vite. [App.tsx](src/App.tsx) defines the routes with React Router and sets the order of the homepage sections. [Components](src/components/) contain the page layouts and GSAP animations, with [CSS files](src/components/styles/) grouped by component.

| Content | Where to edit |
| --- | --- |
| Introduction and bio | [Landing.tsx](src/components/Landing.tsx) and [About.tsx](src/components/About.tsx) |
| Projects | [Data.ts](src/util/Data.ts) |
| Research publications | [publicationData.ts](src/util/publicationData.ts) |
| Hackathons | [hackathonData.ts](src/util/hackathonData.ts) |
| Volunteering | [volunteeringData.ts](src/util/volunteeringData.ts) |

The projects page builds its filters from the `category` field in `workData`. Reuse an existing category name to group a new project with similar work.

## Credits and license

This site builds on portfolio work by [Moncy Yohannan](https://www.moncy.dev/). The [Personal Portfolio License v1.0](LICENSE) allows study and limited use of small code excerpts for personal learning. Any permitted reuse requires clear credit to Moncy Yohannan and a link to the original source.

The license prohibits copying the full site or design, redistribution, and commercial use. Tutorials, videos, or courses based on this exact project require permission. Original visual assets, including 3D models and textures, require separate permission.
