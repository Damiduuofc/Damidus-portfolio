import type { CSSProperties } from "react";
import type { WorkItem } from "../util/Data";
import "./styles/ProjectBanner.css";

const art: Record<string, [string, string, string, string]> = {
  1: ["Care101", "Hospital dashboard", "#092443", "#4088bb"],
  2: ["Rotaract", "KDUSC club website", "#480724", "#dc3473"],
  3: ["Viyana", "Café & family restaurant", "#382116", "#bf8440"],
  4: ["Care101", "Mobile health app", "#003658", "#12bddc"],
  5: ["Care101", "Interface design", "#31174e", "#a77cea"],
  6: ["Coffee & Joy", "Café website", "#30140e", "#ae6543"],
  7: ["Students", "Student management system", "#063739", "#20b3a0"],
  8: ["MiniMart", "KDU point of sale", "#152d27", "#80b160"],
  9: ["Super Mario Run", "DSA edition", "#142658", "#397bf4"],
};

export default function ProjectBanner({ project }: { project: WorkItem }) {
  const [name, caption, base, light] = art[project.id] ??
    [project.title, project.category, "#281945", "#9465bb"];
  return (
    <div className="project-banner" data-art={project.id}
      style={{ "--base": base, "--light": light } as CSSProperties}>
      <div className="banner-copy">
        <strong>{name}</strong>
        <span>{caption}</span>
      </div>
      <div className="banner-screen">
        <img src={project.image} alt={project.alt ?? project.title} loading="lazy"
          width={project.width} height={project.height} draggable={false} />
      </div>
    </div>
  );
}
