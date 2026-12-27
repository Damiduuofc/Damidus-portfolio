import ProjectBanner from "./ProjectBanner";
import { useRef, useId } from "react";
import type { IconType } from "react-icons";
import { FaCube, FaDatabase, FaGamepad, FaJava, FaUsers, FaProjectDiagram } from "react-icons/fa";
import {
  SiCss, SiElectron, SiExpo, SiExpress, SiFigma, SiGradle, SiHtml5,
  SiJavascript, SiJunit5, SiMongodb, SiMysql, SiNextdotjs, SiNodedotjs,
  SiReact, SiTailwindcss, SiVite,
} from "react-icons/si";
import { MdArrowOutward } from "react-icons/md";
import { WorkItem } from "../util/Data";
import "./styles/ProjectCard.css";

const toolIcons: Record<string, [IconType, string]> = {
  React: [SiReact, "#61dafb"],
  "Node.js": [SiNodedotjs, "#83cd66"],
  Express: [SiExpress, "#fff"],
  MongoDB: [SiMongodb, "#55ca70"],
  ViteJS: [SiVite, "var(--accentColor)"],
  JavaScript: [SiJavascript, "#f7df1e"],
  "Next.js": [SiNextdotjs, "#fff"],
  Expo: [SiExpo, "#fff"],
  Figma: [SiFigma, "#87caff"],
  "User Research": [FaUsers, "var(--accentColor)"],
  Prototyping: [FaProjectDiagram, "var(--accentColor)"],
  "Tailwind CSS": [SiTailwindcss, "#38bdf8"],
  Java: [FaJava, "#ff9470"],
  "Java 21": [FaJava, "#ff9470"],
  MySQL: [SiMysql, "#66bde9"],
  JDBC: [FaDatabase, "var(--accentColor)"],
  Electron: [SiElectron, "#9feaf9"],
  HTML: [SiHtml5, "#ff7955"],
  CSS: [SiCss, "var(--accentColor)"],
  libGDX: [FaGamepad, "#ff7878"],
  LWJGL3: [FaCube, "#87caff"],
  Gradle: [SiGradle, "#80ded5"],
  "JUnit 5": [SiJunit5, "#63cd90"],
};

type ProjectCardProps = {
  project: WorkItem;
};

const ProjectCard = ({ project }: ProjectCardProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const tools = project.tools
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const tags = (
    <ul className="pcard-tags" aria-label="Tools and features">
      {tools.map((tool) => {
        const [Icon, color] = toolIcons[tool] ?? [];
        return (
          <li key={tool}>
            {Icon && <Icon size={16} color={color} aria-hidden="true" />}
            {tool}
          </li>
        );
      })}
    </ul>
  );
  return (
    <article className="pcard">
      <div className="pcard-link" data-cursor="disable">
        <ProjectBanner project={project} />
        <div className="pcard-body">
          <div>
            <span>{project.category}</span>
            <h2>{project.title}</h2>
          </div>
          <MdArrowOutward aria-hidden="true" />
        </div>
        <button
          type="button"
          className="pcard-trigger"
          aria-label={`View details for ${project.title}`}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        />
      </div>
        <dialog
          ref={dialog}
          className="project-dialog"
          aria-labelledby={titleId}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
        >
          <div className="project-panel">
            <button
              className="project-close"
              type="button"
              aria-label="Close project details"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            <img src={project.image} alt={project.alt || project.title} loading="lazy" />
            <div className="project-info">
              <span>{project.category}</span>
              <h2 id={titleId}>{project.title}</h2>
              <p className="pcard-description">{project.description}</p>
              <h3>Technologies & tools</h3>
              {tags}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer">
                  View project <MdArrowOutward aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </dialog>
    </article>
  );
};

export default ProjectCard;
